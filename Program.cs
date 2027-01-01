using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.RateLimiting;
using Dapper;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;

var b = WebApplication.CreateBuilder(args);
var cs = b.Configuration.GetConnectionString("Db");
var jwtKey = b.Configuration["Jwt:Key"] ?? "";
if (jwtKey.Length < 32) throw new Exception("Set Jwt:Key (32+ random characters)");
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
var adminPhone = (b.Configuration["Admin:Phone"] ?? "").Trim();

b.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => {
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new() {
        IssuerSigningKey = key,
        ValidateIssuer = false,
        ValidateAudience = false,
        RoleClaimType = "role"
    };
    // إلغاء الجلسات القديمة فور تغيير الباسورد عبر TokenVersion
    o.Events = new JwtBearerEvents {
        OnTokenValidated = async ctx => {
            var sub = ctx.Principal?.FindFirstValue("sub");
            var tv = ctx.Principal?.FindFirstValue("tv") ?? "0";
            if (!int.TryParse(sub, out var uid) || !int.TryParse(tv, out var tokenVer)) {
                ctx.Fail("Invalid token");
                return;
            }
            using var db = new SqlConnection(cs);
            var currentVer = await db.ExecuteScalarAsync<int?>("SELECT TokenVersion FROM Users WHERE Id=@uid", new { uid });
            if (currentVer == null || currentVer.Value != tokenVer) {
                ctx.Fail("Session expired");
            }
        }
    };
});
b.Services.AddAuthorization(o => o.AddPolicy("coach", p => p.RequireRole("coach")));
b.Services.AddRateLimiter(o => {
    o.RejectionStatusCode = 429;
    o.AddPolicy("auth", c => RateLimitPartition.GetFixedWindowLimiter(
        c.Connection.RemoteIpAddress?.ToString() ?? "x",
        _ => new() { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
    o.AddPolicy("upload", c => RateLimitPartition.GetFixedWindowLimiter(
        c.User.FindFirstValue("sub") ?? c.Connection.RemoteIpAddress?.ToString() ?? "u",
        _ => new() { PermitLimit = 5, Window = TimeSpan.FromMinutes(1) }));
});

var app = b.Build();
var uploads = Path.Combine(app.Environment.ContentRootPath, "App_Data", "uploads");
Directory.CreateDirectory(uploads);
SqlConnection Db() => new(cs);

// إنشاء حساب الكوتش أول مرة فقط / seed coach once
var adminPass = app.Configuration["Admin:Password"];
if (!string.IsNullOrEmpty(adminPass) && !string.IsNullOrEmpty(adminPhone)) {
    using var db = Db();
    var existing = await db.QuerySingleOrDefaultAsync<(int Id, string Role)?>(
        "SELECT Id, Role FROM Users WHERE Phone=@p", new { p = adminPhone });
    if (existing == null) {
        await db.ExecuteAsync(
            @"IF NOT EXISTS(SELECT 1 FROM Users WHERE Role='coach')
              INSERT Users(FullName,Phone,PasswordHash,Role) VALUES(N'كوتش يوسف قمر',@p,@h,'coach')",
            new { p = adminPhone, h = BCrypt.Net.BCrypt.HashPassword(adminPass) });
    } else if (existing.Value.Role != "coach") {
        throw new Exception($"Admin:Phone ({adminPhone}) is already registered as a client. Fix it in DB first.");
    }
}

if (!app.Environment.IsDevelopment()) {
    app.UseHttpsRedirection();
}

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

static int Me(ClaimsPrincipal u) => int.Parse(u.FindFirstValue("sub")!);
static bool Coach(ClaimsPrincipal u) => u.IsInRole("coach");
static bool Can(ClaimsPrincipal u, int id) => Coach(u) || Me(u) == id;
string Token(int id, string role, int tv) => new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken(
    claims: new[] {
        new Claim("sub", id.ToString()),
        new Claim("role", role),
        new Claim("tv", tv.ToString())
    },
    expires: DateTime.UtcNow.AddDays(7),
    signingCredentials: new(key, SecurityAlgorithms.HmacSha256)));
static IResult Bad(string m) => Results.BadRequest(new { error = m });

var api = app.MapGroup("/api");

api.MapPost("/register", async (Register r) => {
    var name = r.Name?.Trim();
    var phone = r.Phone?.Trim();
    if (name is not { Length: >= 2 and <= 100 } || phone is not { Length: >= 10 and <= 20 } || !phone.All(char.IsAsciiDigit))
        return Bad("اكتب الاسم ورقم موبايل صحيح");
    if (!string.IsNullOrEmpty(adminPhone) && phone == adminPhone)
        return Bad("الرقم ده محجوز لإدارة الموقع");
    if (r.Password is not { Length: >= 8 and <= 70 })
        return Bad("الباسورد 8 حروف على الأقل");
    using var db = Db();
    try {
        var id = await db.ExecuteScalarAsync<int>(
            @"INSERT Users(FullName,Phone,PasswordHash,TokenVersion) OUTPUT INSERTED.Id VALUES(@name,@phone,@h,0)",
            new { name, phone, h = BCrypt.Net.BCrypt.HashPassword(r.Password) });
        return Results.Ok(new { token = Token(id, "client", 0) });
    } catch (SqlException e) when (e.Number is 2627 or 2601) { return Bad("الرقم مسجل قبل كده"); }
}).RequireRateLimiting("auth");

api.MapPost("/login", async (Login r) => {
    using var db = Db();
    var u = await db.QuerySingleOrDefaultAsync(
        "SELECT Id id,PasswordHash hash,Role role,TokenVersion tv FROM Users WHERE Phone=@p",
        new { p = r.Phone?.Trim() ?? "" });
    if (u == null || !BCrypt.Net.BCrypt.Verify(r.Password ?? "", (string)u.hash))
        return Bad("الرقم أو الباسورد غلط");
    return Results.Ok(new { token = Token((int)u.id, (string)u.role, (int)u.tv) });
}).RequireRateLimiting("auth");

api.MapGet("/packages", async () => {
    using var db = Db();
    return Results.Ok(await db.QueryAsync(
        "SELECT Id id,Name name,Details details,Price price,OldPrice oldPrice,Badge badge,Days days,IsActive isActive FROM Packages WHERE IsActive=1 ORDER BY Days"));
});


api.MapGet("/settings", async () => {
    using var db = Db();
    var rows = await db.QueryAsync<(string Key, string Value)>("SELECT [Key], [Value] FROM SiteSettings");
    return Results.Ok(rows.ToDictionary(r => r.Key, r => r.Value));
});

var auth = api.MapGroup("").RequireAuthorization();
var coach = api.MapGroup("/coach").RequireAuthorization("coach");

auth.MapGet("/clients/{id:int}", async (int id, ClaimsPrincipal me) => {
    if (!Can(me, id)) return Results.Forbid();
    using var db = Db(); var p = new { id };
    var user = await db.QuerySingleOrDefaultAsync(
        "SELECT Id id,FullName name,Phone phone,Goal goal,HealthNotes health,Role role FROM Users WHERE Id=@id", p);
    if (user == null) return Results.NotFound();
    var subs = await db.QueryAsync(@"SELECT s.Id id,k.Name package,s.Status status,s.EndsAt endsAt FROM Subscriptions s
        JOIN Packages k ON k.Id=s.PackageId WHERE s.UserId=@id ORDER BY s.Id DESC", p);
    var active = await db.ExecuteScalarAsync<int>(
        "SELECT COUNT(*) FROM Subscriptions WHERE UserId=@id AND Status='active' AND EndsAt>SYSUTCDATETIME()", p) > 0;
    var plans = active || Coach(me)
        ? await db.QueryAsync("SELECT Id id,Kind kind,Title title,Body body FROM Plans WHERE UserId=@id ORDER BY Id DESC", p)
        : Enumerable.Empty<dynamic>();
    var checkins = await db.QueryAsync(
        "SELECT TOP 26 Weight weight,Waist waist,Notes notes,CreatedAt at FROM Checkins WHERE UserId=@id ORDER BY Id DESC", p);
    var files = await db.QueryAsync(
        "SELECT Id id,Name name,Category category FROM Files WHERE UserId=@id ORDER BY Id DESC", p);
    var messages = await db.QueryAsync(
        "SELECT * FROM (SELECT TOP 100 Id id,SenderId sender,Body body FROM Messages WHERE UserId=@id ORDER BY Id DESC) m ORDER BY id", p);
    return Results.Ok(new { user = (object)user, active, subs, plans, checkins, files, messages });
});

auth.MapGet("/me", (ClaimsPrincipal me) => Results.Ok(new { id = Me(me), role = Coach(me) ? "coach" : "client" }));

static Task Notify(SqlConnection db, int userId, string title, string? body, string? link = "#me") =>
    db.ExecuteAsync("INSERT Notifications(UserId,Title,Body,Link) VALUES(@userId,@title,@body,@link)",
        new { userId, title, body, link });

auth.MapGet("/notifications", async (ClaimsPrincipal me) => {
    using var db = Db();
    var list = await db.QueryAsync(
        "SELECT TOP 30 Id id,Title title,Body body,Link link,IsRead isRead,CreatedAt createdAt FROM Notifications WHERE UserId=@id ORDER BY CreatedAt DESC,Id DESC",
        new { id = Me(me) });
    return Results.Ok(list);
});

auth.MapPost("/notifications/read-all", async (ClaimsPrincipal me) => {
    using var db = Db();
    await db.ExecuteAsync("UPDATE Notifications SET IsRead=1 WHERE UserId=@id AND IsRead=0", new { id = Me(me) });
    return Results.Ok();
});

auth.MapPost("/me/password", async (ChangePass r, ClaimsPrincipal me) => {
    if (r.NewPassword is not { Length: >= 8 and <= 70 }) return Bad("الباسورد الجديد 8 حروف على الأقل");
    using var db = Db();
    var uid = Me(me);
    var u = await db.QuerySingleOrDefaultAsync(
        "SELECT PasswordHash hash,Role role,TokenVersion tv FROM Users WHERE Id=@uid", new { uid });
    if (u == null || !BCrypt.Net.BCrypt.Verify(r.CurrentPassword ?? "", (string)u.hash))
        return Bad("الباسورد الحالي غلط");
    var newTv = (int)u.tv + 1;
    await db.ExecuteAsync("UPDATE Users SET PasswordHash=@h,TokenVersion=@tv WHERE Id=@uid",
        new { uid, h = BCrypt.Net.BCrypt.HashPassword(r.NewPassword), tv = newTv });
    return Results.Ok(new { token = Token(uid, (string)u.role, newTv) });
});

auth.MapPut("/profile", async (Profile r, ClaimsPrincipal me) => {
    if (r.Goal?.Length > 300 || r.Health?.Length > 1500) return Bad("الكلام طويل");
    using var db = Db();
    await db.ExecuteAsync("UPDATE Users SET Goal=@Goal,HealthNotes=@Health WHERE Id=@id",
        new { r.Goal, r.Health, id = Me(me) });
    return Results.Ok();
});

auth.MapPost("/checkins", async (Checkin r, ClaimsPrincipal me) => {
    if (r.Weight is < 25 or > 350 || r.Waist is < 30 or > 250 || r.Notes?.Length > 1000) return Bad("راجع الأرقام");
    using var db = Db();
    await db.ExecuteAsync("INSERT Checkins(UserId,Weight,Waist,Notes) VALUES(@id,@Weight,@Waist,@Notes)",
        new { id = Me(me), r.Weight, r.Waist, r.Notes });
    return Results.Ok();
});

auth.MapPost("/clients/{id:int}/messages", async (int id, Msg r, ClaimsPrincipal me) => {
    if (!Can(me, id)) return Results.Forbid();
    if (string.IsNullOrWhiteSpace(r.Body) || r.Body.Length > 1000) return Bad("رسالة فاضية أو طويلة");
    using var db = Db();
    await db.ExecuteAsync("INSERT Messages(UserId,SenderId,Body) VALUES(@id,@s,@Body)",
        new { id, s = Me(me), r.Body });
    return Results.Ok();
});

const int MaxFilesPerClient = 60;
const string InsertFile = "INSERT Files(UserId,UploadedBy,Category,Name,StoredName) VALUES(@id,@by,@cat,@name,@stored)";

async Task<(string? stored, string? name, string? error)> Save(IFormFile? f) {
    if (f == null || f.Length == 0 || f.Length > 5_000_000) return (null, null, "الملف لازم يكون أقل من 5MB");
    var head = new byte[4];
    using (var s = f.OpenReadStream()) await s.ReadAtLeastAsync(head, 4, false);
    var ext = head[0] == 0xFF && head[1] == 0xD8 ? ".jpg" : head[0] == 0x89 && head[1] == 0x50 ? ".png"
            : head[0] == 0x25 && head[1] == 0x50 ? ".pdf" : null;
    if (ext == null) return (null, null, "مسموح JPG أو PNG أو PDF بس");
    var stored = Guid.NewGuid().ToString("N") + ext;
    using (var o = File.Create(Path.Combine(uploads, stored))) await f.CopyToAsync(o);
    var n = Path.GetFileName(f.FileName);
    return (stored, n.Length > 200 ? n[^200..] : n, null);
}

auth.MapPost("/clients/{id:int}/files", async (int id, HttpRequest req, ClaimsPrincipal me) => {
    if (!Can(me, id)) return Results.Forbid();
    using var db = Db();
    var count = await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Files WHERE UserId=@id", new { id });
    if (count >= MaxFilesPerClient) return Bad($"وصلت للحد الأقصى ({MaxFilesPerClient} ملف). امسح ملف قديم الأول.");
    var (stored, name, error) = await Save((await req.ReadFormAsync()).Files.FirstOrDefault());
    if (error != null) return Bad(error);
    await db.ExecuteAsync(InsertFile, new { id, by = Me(me), cat = "general", name, stored });
    return Results.Ok();
}).RequireRateLimiting("upload");

auth.MapGet("/files/{fileId:int}", async (int fileId, ClaimsPrincipal me) => {
    using var db = Db();
    var f = await db.QuerySingleOrDefaultAsync(
        "SELECT UserId userId,Name name,StoredName stored FROM Files WHERE Id=@fileId", new { fileId });
    if (f == null || !Can(me, (int)f.userId)) return Results.NotFound();
    var path = Path.Combine(uploads, (string)f.stored);
    if (!File.Exists(path)) return Results.NotFound();
    return TypedResults.PhysicalFile(path, "application/octet-stream", (string)f.name);
});

auth.MapDelete("/files/{fileId:int}", async (int fileId, ClaimsPrincipal me) => {
    using var db = Db();
    var f = await db.QuerySingleOrDefaultAsync(
        "SELECT UserId userId,StoredName stored FROM Files WHERE Id=@fileId", new { fileId });
    if (f == null || !Can(me, (int)f.userId)) return Results.NotFound();
    await db.ExecuteAsync("DELETE Files WHERE Id=@fileId", new { fileId });
    var path = Path.Combine(uploads, (string)f.stored);
    if (File.Exists(path)) File.Delete(path);
    return Results.Ok();
});

// طلب اشتراك + إيصال التحويل (إجباري)
auth.MapPost("/subscriptions", async (HttpRequest req, ClaimsPrincipal me) => {
    var form = await req.ReadFormAsync();
    if (!int.TryParse(form["packageId"], out var pkg)) return Bad("اختار باقة");
    if (form.Files.Count == 0) return Bad("ارفع صورة إيصال التحويل الأول");
    using var db = Db(); var id = Me(me);
    if (await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Packages WHERE Id=@pkg AND IsActive=1", new { pkg }) == 0)
        return Bad("الباقة غير متاحة");
    if (await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Subscriptions WHERE UserId=@id AND Status='pending'", new { id }) > 0)
        return Bad("عندك طلب قيد المراجعة");
    var (stored, name, error) = await Save(form.Files[0]);
    if (error != null) return Bad(error);
    await db.ExecuteAsync(InsertFile, new { id, by = id, cat = "receipt", name, stored });
    await db.ExecuteAsync("INSERT Subscriptions(UserId,PackageId) VALUES(@id,@pkg)", new { id, pkg });
    return Results.Ok();
}).RequireRateLimiting("upload");

// ===== لوحة الكوتش =====
coach.MapGet("/clients", async () => {
    using var db = Db();
    return Results.Ok(await db.QueryAsync(@"SELECT u.Id id,u.FullName name,u.Phone phone,s.Id subId,s.Status status,k.Name package,s.EndsAt endsAt
        FROM Users u OUTER APPLY(SELECT TOP 1 * FROM Subscriptions WHERE UserId=u.Id ORDER BY Id DESC) s
        LEFT JOIN Packages k ON k.Id=s.PackageId WHERE u.Role='client'
        ORDER BY CASE WHEN s.Status='pending' THEN 0 ELSE 1 END,u.Id DESC"));
});

coach.MapGet("/packages", async () => {
    using var db = Db();
    return Results.Ok(await db.QueryAsync(
        "SELECT Id id,Name name,Details details,Price price,OldPrice oldPrice,Badge badge,Days days,IsActive isActive FROM Packages ORDER BY Days,Id"));
});

coach.MapPost("/packages", async (Package r) => {
    if (string.IsNullOrWhiteSpace(r.Name) || r.Name.Length > 80 || r.Details == null || r.Details.Length > 500 || r.Price < 0 || r.Days < 1)
        return Bad("راجع بيانات الباقة");
    using var db = Db();
    var id = await db.ExecuteScalarAsync<int>(
        "INSERT Packages(Name,Details,Price,OldPrice,Badge,Days,IsActive) OUTPUT INSERTED.Id VALUES(@Name,@Details,@Price,@OldPrice,@Badge,@Days,1)", r);
    return Results.Ok(new { id });
});

coach.MapPut("/packages/{id:int}", async (int id, Package r) => {
    if (string.IsNullOrWhiteSpace(r.Name) || r.Name.Length > 80 || r.Details == null || r.Details.Length > 500 || r.Price < 0 || r.Days < 1)
        return Bad("راجع بيانات الباقة");
    using var db = Db();
    await db.ExecuteAsync("UPDATE Packages SET Name=@Name,Details=@Details,Price=@Price,OldPrice=@OldPrice,Badge=@Badge,Days=@Days WHERE Id=@id",
        new { id, r.Name, r.Details, r.Price, r.OldPrice, r.Badge, r.Days });
    return Results.Ok();
});

coach.MapPut("/packages/{id:int}/active", async (int id, ActiveToggle r) => {
    using var db = Db();
    await db.ExecuteAsync("UPDATE Packages SET IsActive=@IsActive WHERE Id=@id", new { id, r.IsActive });
    return Results.Ok();
});

coach.MapPost("/subscriptions/{id:int}/{action}", async (int id, string action) => {
    if (action is not ("approve" or "reject")) return Results.NotFound();
    using var db = Db();
    await db.ExecuteAsync(action == "approve"
        ? @"UPDATE s SET Status='active',StartsAt=x.start,EndsAt=DATEADD(DAY,k.Days,x.start)
            FROM Subscriptions s JOIN Packages k ON k.Id=s.PackageId
            CROSS APPLY(SELECT ISNULL(MAX(EndsAt),SYSUTCDATETIME()) start FROM Subscriptions
              WHERE UserId=s.UserId AND Status='active' AND EndsAt>SYSUTCDATETIME()) x
            WHERE s.Id=@id AND s.Status='pending'"
        : "UPDATE Subscriptions SET Status='rejected' WHERE Id=@id AND Status='pending'", new { id });
    var uid = await db.ExecuteScalarAsync<int?>("SELECT UserId FROM Subscriptions WHERE Id=@id", new { id });
    if (uid.HasValue)
        await Notify(db, uid.Value,
            action == "approve" ? "تم تفعيل اشتراكك 🎉" : "تحديث على طلب الاشتراك",
            action == "approve" ? "اشتراكك بقى نشط دلوقتي وتقدر تشوف برنامجك كامل." : "تم رفض طلب الاشتراك، تواصل مع الكوتش للاستفسار.",
            "#me");
    return Results.Ok();
});

coach.MapPost("/clients/{id:int}/plans", async (int id, Plan r) => {
    if (r.Kind is not ("workout" or "nutrition") || string.IsNullOrWhiteSpace(r.Title) || r.Title.Length > 120 || string.IsNullOrWhiteSpace(r.Body))
        return Bad("كمّل البيانات");
    using var db = Db();
    await db.ExecuteAsync("INSERT Plans(UserId,Kind,Title,Body) VALUES(@id,@Kind,@Title,@Body)",
        new { id, r.Kind, r.Title, r.Body });
    await Notify(db, id,
        r.Kind == "workout" ? "نزل لك برنامج تمرين جديد 🏋️" : "نزل لك نظام تغذية جديد 🥗",
        r.Title, "#me");
    return Results.Ok();
});

coach.MapDelete("/plans/{id:int}", async (int id) => {
    using var db = Db();
    await db.ExecuteAsync("DELETE Plans WHERE Id=@id", new { id });
    return Results.Ok();
});

coach.MapPost("/clients/{id:int}/password", async (int id, Password r) => {
    if (r.Value is not { Length: >= 8 and <= 70 }) return Bad("الباسورد 8 حروف على الأقل");
    using var db = Db();
    await db.ExecuteAsync(
        "UPDATE Users SET PasswordHash=@h,TokenVersion=TokenVersion+1 WHERE Id=@id AND Role='client'",
        new { id, h = BCrypt.Net.BCrypt.HashPassword(r.Value) });
    return Results.Ok();
});


coach.MapGet("/stats", async () => {
    using var db = Db();
    var totalClients = await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Users WHERE Role='client'");
    var activeSubs = await db.ExecuteScalarAsync<int>("SELECT COUNT(DISTINCT UserId) FROM Subscriptions WHERE Status='active' AND EndsAt>SYSUTCDATETIME()");
    var pendingSubs = await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Subscriptions WHERE Status='pending'");
    var expiringSoon = await db.ExecuteScalarAsync<int>("SELECT COUNT(DISTINCT UserId) FROM Subscriptions WHERE Status='active' AND EndsAt BETWEEN SYSUTCDATETIME() AND DATEADD(DAY,7,SYSUTCDATETIME())");
    return Results.Ok(new { totalClients, activeSubs, pendingSubs, expiringSoon });
});

coach.MapPut("/settings", async (Dictionary<string, string> items) => {
    using var db = Db();
    foreach (var kv in items) {
        if (string.IsNullOrWhiteSpace(kv.Key) || kv.Key.Length > 60 || (kv.Value?.Length ?? 0) > 4000) continue;
        await db.ExecuteAsync(@"
            MERGE SiteSettings AS t
            USING (SELECT @k AS [Key], @v AS [Value]) AS s
            ON t.[Key] = s.[Key]
            WHEN MATCHED THEN UPDATE SET [Value]=s.[Value], UpdatedAt=SYSUTCDATETIME()
            WHEN NOT MATCHED THEN INSERT([Key],[Value]) VALUES(s.[Key], s.[Value]);",
            new { k = kv.Key, v = kv.Value ?? "" });
    }
    return Results.Ok();
});

coach.MapPut("/plans/{id:int}", async (int id, Plan r) => {
    if (r.Kind is not ("workout" or "nutrition") || string.IsNullOrWhiteSpace(r.Title) || r.Title.Length > 120 || string.IsNullOrWhiteSpace(r.Body))
        return Bad("كمّل البيانات");
    using var db = Db();
    await db.ExecuteAsync("UPDATE Plans SET Kind=@Kind,Title=@Title,Body=@Body WHERE Id=@id",
        new { id, r.Kind, r.Title, r.Body });
    var puid = await db.ExecuteScalarAsync<int?>("SELECT UserId FROM Plans WHERE Id=@id", new { id });
    if (puid.HasValue)
        await Notify(db, puid.Value, "تم تحديث برنامجك ✏️", r.Title, "#me");
    return Results.Ok();
});

coach.MapPost("/clients/{id:int}/extend", async (int id, ExtendReq r) => {
    if (r.Days is < 1 or > 365) return Bad("عدد الأيام من 1 إلى 365");
    using var db = Db();
    var updated = await db.ExecuteAsync(@"
        UPDATE Subscriptions SET EndsAt = DATEADD(DAY, @days, CASE WHEN EndsAt > SYSUTCDATETIME() THEN EndsAt ELSE SYSUTCDATETIME() END)
        WHERE Id = (SELECT TOP 1 Id FROM Subscriptions WHERE UserId=@id AND Status='active' ORDER BY EndsAt DESC)",
        new { id, days = r.Days });
    if (updated == 0) return Bad("لا يوجد اشتراك مفعّل لهذا العميل");
    await Notify(db, id, $"تم تمديد اشتراكك +{r.Days} يوم ✨", "بالتوفيق في تكملة مشوارك مع الكوتش.", "#me");
    return Results.Ok();
});


coach.MapPut("/clients/{id:int}", async (int id, CoachEditClient r) => {
    using var db = Db();
    await db.ExecuteAsync(
        "UPDATE Users SET FullName=@Name,Goal=@Goal,HealthNotes=@Health WHERE Id=@id AND Role='client'",
        new { id, Name = r.Name?.Trim() ?? "", r.Goal, r.Health });
    return Results.Ok();
});

coach.MapPost("/subscriptions/{id:int}/pause", async (int id) => {
    using var db = Db();
    await db.ExecuteAsync("UPDATE Subscriptions SET Status='rejected' WHERE Id=@id AND Status='active'", new { id });
    var puid2 = await db.ExecuteScalarAsync<int?>("SELECT UserId FROM Subscriptions WHERE Id=@id", new { id });
    if (puid2.HasValue)
        await Notify(db, puid2.Value, "تم إيقاف الاشتراك مؤقتاً", "تواصل مع الكوتش لو حابب تعيد التفعيل.", "#me");
    return Results.Ok();
});

coach.MapDelete("/clients/{id:int}", async (int id) => {
    using var db = Db();
    var files = await db.QueryAsync<string>("SELECT StoredName FROM Files WHERE UserId=@id", new { id });
    await db.ExecuteAsync("DELETE Notifications WHERE UserId=@id", new { id });
    await db.ExecuteAsync("DELETE Messages WHERE UserId=@id OR SenderId=@id", new { id });
    await db.ExecuteAsync("DELETE Files WHERE UserId=@id OR UploadedBy=@id", new { id });
    await db.ExecuteAsync("DELETE Checkins WHERE UserId=@id", new { id });
    await db.ExecuteAsync("DELETE Plans WHERE UserId=@id", new { id });
    await db.ExecuteAsync("DELETE Subscriptions WHERE UserId=@id", new { id });
    await db.ExecuteAsync("DELETE Users WHERE Id=@id AND Role='client'", new { id });
    foreach (var st in files) {
        var fp = Path.Combine(uploads, st);
        if (File.Exists(fp)) File.Delete(fp);
    }
    return Results.Ok();
});


coach.MapDelete("/packages/{id:int}", async (int id) => {
    using var db = Db();
    var used = await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Subscriptions WHERE PackageId=@id", new { id });
    if (used > 0) return Bad("الباقة مرتبطة باشتراكات — استخدم زر إخفاء بدلاً من الحذف");
    await db.ExecuteAsync("DELETE Packages WHERE Id=@id", new { id });
    return Results.Ok();
});

app.Run();

record Register(string Name, string Phone, string Password);
record Login(string Phone, string Password);
record ChangePass(string CurrentPassword, string NewPassword);
record Profile(string Goal, string Health);
record Checkin(decimal Weight, decimal? Waist, string Notes);
record Msg(string Body);
record Plan(string Kind, string Title, string Body);
record Package(string Name, string Details, decimal? Price, decimal? OldPrice, string? Badge, int Days);
record ActiveToggle(bool IsActive);
record Password(string Value);

record ExtendReq(int Days);

record CoachEditClient(string Name, string Goal, string Health);
