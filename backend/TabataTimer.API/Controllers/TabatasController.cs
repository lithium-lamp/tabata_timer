
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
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
    public async Task<IActionResult> GetTabatas(int pageNumber = 1, int pageSize = 10)
    {
        var totalCount = await _context.Tabatas.CountAsync();
        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

        var tabatas = await _context.Tabatas
            .OrderBy(t => t.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { Tabatas = tabatas, TotalPages = totalPages });
    }
}
