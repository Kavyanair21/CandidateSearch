
using CandidateSearch.API.Models;
using Microsoft.EntityFrameworkCore;

namespace CandidateSearch.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Candidate> Candidates => Set<Candidate>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Each tenant must have a unique name.
        modelBuilder.Entity<Tenant>()
            .HasIndex(t => t.Name)
            .IsUnique();

        // An email must be globally unique.
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        // Configure User-Tenant relationship.
        modelBuilder.Entity<User>()
            .HasOne(u => u.Tenant)
            .WithMany(t => t.Users)
            .HasForeignKey(u => u.TenantId)
            .OnDelete(DeleteBehavior.Restrict);

        // Configure Candidate-Tenant relationship.
        modelBuilder.Entity<Candidate>()
            .HasOne(c => c.Tenant)
            .WithMany(t => t.Candidates)
            .HasForeignKey(c => c.TenantId)
            .OnDelete(DeleteBehavior.Restrict);

        // Add indexes to improve candidate search.
       // Add indexes to improve candidate search.
modelBuilder.Entity<Candidate>()
    .HasIndex(c => new
    {
        c.TenantId,
        c.CreatedAt,
        c.Id
    });

modelBuilder.Entity<Candidate>()
    .HasIndex(c => c.Location);

modelBuilder.Entity<Candidate>()
    .HasIndex(c => c.Education);
    }
}
