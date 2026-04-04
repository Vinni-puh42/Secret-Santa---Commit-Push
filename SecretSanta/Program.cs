var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

// --- Хранилище ---
var participants = new List<string>(); // нормализованные имена
var assignments = new Dictionary<string, string>();
var wishes = new Dictionary<string, string>();
var originalNames = new Dictionary<string, string>(); // нормализованное → оригинал

// --- Регистрация ---
app.MapPost("/api/santa/register", (RegisterRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.Name))
        return Results.BadRequest("Имя не может быть пустым");

    var originalName = req.Name.Trim();
    var name = originalName.ToLower();

    // сохраняем оригинальное имя
    originalNames[name] = originalName;

    // если уже есть — вернуть старое
    if (assignments.ContainsKey(name))
    {
        return Results.Ok(new RegisterResponse(
            originalName,
            originalNames[assignments[name]]
        ));
    }

    if (!participants.Contains(name))
    {
        participants.Add(name);
        wishes[name] = "";
    }

    if (participants.Count >= 2)
    {
        var shuffled = participants.OrderBy(x => Guid.NewGuid()).ToList();

        for (int i = 0; i < shuffled.Count; i++)
        {
            var giver = shuffled[i];
            var receiver = shuffled[(i + 1) % shuffled.Count];
            assignments[giver] = receiver;
        }
    }

    return Results.Ok(new RegisterResponse(
        originalName,
        assignments.ContainsKey(name)
            ? originalNames[assignments[name]]
            : ""
    ));
});

// --- Сохранить пожелание ---
app.MapPost("/api/santa/wish", (WishRequest req) =>
{
    var name = req.Name.Trim().ToLower();

    if (!participants.Contains(name))
        return Results.NotFound("Пользователь не найден");

    wishes[name] = req.Wish?.Trim() ?? "";

    return Results.Ok(new WishResponse("wish saved"));
});

// --- Получить пожелание ---
app.MapGet("/api/santa/wish/{name}", (string name) =>
{
    var key = name.Trim().ToLower();

    if (!participants.Contains(key))
        return Results.NotFound("Пользователь не найден");

    return Results.Ok(new WishResult(
        originalNames[key],
        wishes[key]
    ));
});

app.Run();

// --- DTO ---
record RegisterRequest(string Name);
record RegisterResponse(string UserName, string GiftFor);
record WishRequest(string Name, string Wish);
record WishResponse(string Status);
record WishResult(string Name, string Wish);