
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using TabataTimer.API.Data;

namespace TabataTimer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TabatasController : ControllerBase
{
    private readonly AppDbContext _context;

    public TabatasController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetTabatas(int pageNumber = 1, int pageSize = 3)
    {
        var totalCount = await _context.Tabatas.CountAsync();
        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

        var tabatas = await _context.Tabatas
            .OrderByDescending(t => t.CreatedAtUtc)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { Tabatas = tabatas, TotalPages = totalPages });
    }

    public class TabataDto {
        public int RoundCount { get; set; } = 0;

        public int WorkSeconds { get; set; } = 0;

        public int RestSeconds { get; set; } = 0;
    }

    [HttpPost]
    public async Task<IActionResult> CreateTabata([FromBody] TabataDto tabataDto)
    {
        Models.Tabata tabata = new Models.Tabata
        {
            RoundCount = tabataDto.RoundCount,
            WorkSeconds = tabataDto.WorkSeconds,
            RestSeconds = tabataDto.RestSeconds,
            CreatedAtUtc = DateTime.UtcNow
        };

        _context.Tabatas.Add(tabata);
        await _context.SaveChangesAsync();

        return Ok(new { Message = tabata });
    }
}
