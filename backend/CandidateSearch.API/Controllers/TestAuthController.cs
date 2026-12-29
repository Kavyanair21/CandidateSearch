using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CandidateSearch.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestAuthController : ControllerBase
{
    [HttpGet("protected")]
    [Authorize]
    public IActionResult Protected()
    {
        return Ok(new
        {
            message = "JWT authentication successful!",
            userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
            tenantId = User.FindFirst("TenantId")?.Value,
            fullName = User.Identity?.Name
        });
    }
}