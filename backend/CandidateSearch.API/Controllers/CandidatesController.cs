
using System.Security.Claims;
using CandidateSearch.API.Data;
using CandidateSearch.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CandidateSearch.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CandidatesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CandidatesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search(
        [FromQuery] CandidateSearchRequest request)
    {
        // Get authenticated user's tenant and email from JWT.
        var tenantIdValue = User.FindFirst("TenantId")?.Value;
        var currentUserEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        if (!int.TryParse(tenantIdValue, out int tenantId) ||
            string.IsNullOrWhiteSpace(currentUserEmail))
        {
            return Unauthorized(new
            {
                message = "Invalid authentication information."
            });
        }

        // Validate pagination.
        if (request.Page < 1 || request.PageSize < 1 ||
            request.PageSize > 100)
        {
            return BadRequest(new
            {
                message = "Page must be at least 1 and PageSize must be between 1 and 100."
            });
        }

        if (request.MinAge < 0 || request.MaxAge < 0 ||
            (request.MinAge.HasValue && request.MaxAge.HasValue &&
             request.MinAge > request.MaxAge))
        {
            return BadRequest(new
            {
                message = "Invalid age range."
            });
        }

        if (request.CreatedFrom > request.CreatedTo ||
            request.LastLoginFrom > request.LastLoginTo)
        {
            return BadRequest(new
            {
                message = "Invalid date range."
            });
        }

        // Find the candidate ID associated with the logged-in user.
        int? currentCandidateId = await _context.Candidates
            .Where(c =>
                c.TenantId == tenantId &&
                c.Email.ToLower() == currentUserEmail.ToLower())
            .Select(c => (int?)c.Id)
            .FirstOrDefaultAsync();

        // Start with candidates belonging only to this tenant.
        IQueryable<Models.Candidate> query = _context.Candidates
            .AsNoTracking()
            .Where(c => c.TenantId == tenantId);

        // Exclude the logged-in candidate using Candidate.Id.
        if (currentCandidateId.HasValue)
        {
            query = query.Where(c => c.Id != currentCandidateId.Value);
        }
        // Search by name or email.
        // Search by name or email.
        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            string search = request.Search.Trim().ToLower();

            query = query.Where(c =>
                c.FullName.ToLower().Contains(search) ||
                c.Email.ToLower().Contains(search));
        }

        // Age filters.
        if (request.MinAge.HasValue)
            query = query.Where(c => c.Age >= request.MinAge.Value);

        if (request.MaxAge.HasValue)
            query = query.Where(c => c.Age <= request.MaxAge.Value);

        // Multiple gender selections.
        if (request.Genders?.Count > 0)
        {
            var genders = request.Genders
                .Select(g => g.Trim().ToLower())
                .ToList();

            query = query.Where(c =>
                genders.Contains(c.Gender.ToLower()));
        }

        // Multiple location selections.
        if (request.Locations?.Count > 0)
        {
            var locations = request.Locations
                .Select(l => l.Trim().ToLower())
                .ToList();

            query = query.Where(c =>
                locations.Contains(c.Location.ToLower()));
        }

        if (!string.IsNullOrWhiteSpace(request.Education))
        {
            var educations = request.Education
                .Split(',', StringSplitOptions.RemoveEmptyEntries)
                .Select(e => e.Trim().ToLower())
                .Where(e => !string.IsNullOrWhiteSpace(e))
                .Distinct()
                .ToList();

            if (educations.Count > 0)
            {
                query = query.Where(c =>
                   educations.Any(e => e == c.Education.ToLower()));
            }
        }

        // Created date filters.
        if (request.CreatedFrom.HasValue)
        {
            var createdFromUtc = DateTime.SpecifyKind(
                request.CreatedFrom.Value.Date,
                DateTimeKind.Utc);

            query = query.Where(c =>
                c.CreatedAt >= createdFromUtc);
        }

        if (request.CreatedTo.HasValue)
        {
            var createdToExclusiveUtc = DateTime.SpecifyKind(
                request.CreatedTo.Value.Date.AddDays(1),
                DateTimeKind.Utc);

            query = query.Where(c =>
                c.CreatedAt < createdToExclusiveUtc);
        }

        // Last login date filters.
        if (request.LastLoginFrom.HasValue)
        {
            var lastLoginFromUtc = DateTime.SpecifyKind(
                request.LastLoginFrom.Value.Date,
                DateTimeKind.Utc);

            query = query.Where(c =>
                c.LastLoginAt.HasValue &&
                c.LastLoginAt.Value >= lastLoginFromUtc);
        }

        if (request.LastLoginTo.HasValue)
        {
            var lastLoginToExclusiveUtc = DateTime.SpecifyKind(
                request.LastLoginTo.Value.Date.AddDays(1),
                DateTimeKind.Utc);

            query = query.Where(c =>
                c.LastLoginAt.HasValue &&
                c.LastLoginAt.Value < lastLoginToExclusiveUtc);
        }

        // Count matching records before pagination.

        // Apply planner settings to both count and page queries
        // for text and education searches.
        bool useBitmapScan =
            !string.IsNullOrWhiteSpace(request.Search) ||
            !string.IsNullOrWhiteSpace(request.Education);

        await using var transaction = useBitmapScan
            ? await _context.Database.BeginTransactionAsync()
            : null;

        if (useBitmapScan)
        {
            await _context.Database.ExecuteSqlRawAsync(
                "SET LOCAL enable_indexscan = OFF");

            await _context.Database.ExecuteSqlRawAsync(
                "SET LOCAL enable_seqscan = OFF");
        }

        // Count matching records before pagination.
        int totalCount = await query.CountAsync();

        // Allow only approved sorting fields.
        bool descending = string.Equals(
            request.SortDirection,
            "desc",
            StringComparison.OrdinalIgnoreCase
        );

        string sortBy = request.SortBy?.Trim().ToLowerInvariant() ?? "";

        query = sortBy switch
        {
            "name" or "fullname" => descending
                ? query.OrderByDescending(c => c.FullName).ThenBy(c => c.Id)
                : query.OrderBy(c => c.FullName).ThenBy(c => c.Id),

            "age" => descending
                ? query.OrderByDescending(c => c.Age).ThenBy(c => c.Id)
                : query.OrderBy(c => c.Age).ThenBy(c => c.Id),

            "location" => descending
                ? query.OrderByDescending(c => c.Location).ThenBy(c => c.Id)
                : query.OrderBy(c => c.Location).ThenBy(c => c.Id),

            "createdat" => descending
                ? query.OrderByDescending(c => c.CreatedAt).ThenBy(c => c.Id)
                : query.OrderBy(c => c.CreatedAt).ThenBy(c => c.Id),

            "lastloginat" => descending
                ? query.OrderByDescending(c => c.LastLoginAt).ThenBy(c => c.Id)
                : query.OrderBy(c => c.LastLoginAt).ThenBy(c => c.Id),

            _ => query.OrderByDescending(c => c.CreatedAt).ThenBy(c => c.Id)
        };

        // Database-side pagination and projection.
        var pagedQuery = query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(c => new CandidateDto
            {
                Id = c.Id,
                FullName = c.FullName,
                Email = c.Email,
                Age = c.Age,
                Gender = c.Gender,
                Location = c.Location,
                Education = c.Education,
                CreatedAt = c.CreatedAt,
                LastLoginAt = c.LastLoginAt
            });

        List<CandidateDto> candidates = await pagedQuery.ToListAsync();

        if (transaction is not null)
        {
            await transaction.CommitAsync();
        }




        int totalPages = (int)Math.Ceiling(
            (double)totalCount / request.PageSize);

        return Ok(new CandidateSearchResponse
        {
            Candidates = candidates,
            TotalCount = totalCount,
            Page = request.Page,
            PageSize = request.PageSize,
            TotalPages = totalPages
        });
    }
}
