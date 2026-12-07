namespace TabataTimer.API.Models;

public class Tabata
{
    public int Id { get; set; }

    public int RoundCount { get; set; } = 0;

    public int WorkSeconds { get; set; } = 0;

    public int RestSeconds { get; set; } = 0;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
