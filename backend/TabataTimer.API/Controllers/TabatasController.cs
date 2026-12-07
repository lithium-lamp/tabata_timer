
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
    public async Task<IActionResult> GetTabatas()
    {
        var tabatas = await _context.Tabatas.ToListAsync();

        return Ok(tabatas);
    }
}
