using Microsoft.EntityFrameworkCore;
using TabataTimer.API.Models;

namespace TabataTimer.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Tabata> Tabatas => Set<Tabata>();
}
