
namespace CandidateSearch.API.DTOs;

public class CandidateSearchRequest
{
    // Search by candidate name or email
    public string? Search { get; set; }

    // Age range
    public int? MinAge { get; set; }
    public int? MaxAge { get; set; }

    // Multiple selections
    public List<string>? Genders { get; set; }
    public List<string>? Locations { get; set; }
    public string? Education { get; set; }

    // Created date range
    public DateTime? CreatedFrom { get; set; }
    public DateTime? CreatedTo { get; set; }

    // Last login date range
    public DateTime? LastLoginFrom { get; set; }
    public DateTime? LastLoginTo { get; set; }

    // Pagination
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;

    // Sorting
    public string SortBy { get; set; } = "createdAt";
    public string SortDirection { get; set; } = "desc";
}
