
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using CandidateSearch.API.Data;
using CandidateSearch.API.DTOs;
using CandidateSearch.API.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace CandidateSearch.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly PasswordHasher<User> _passwordHasher;
    private readonly IConfiguration _configuration;

    public AuthController(
        ApplicationDbContext context,
        IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
        _passwordHasher = new PasswordHasher<User>();
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();
        string tenantName = request.TenantName.Trim();

        // Check whether the email is already registered.
        bool emailExists = await _context.Users
            .AnyAsync(u => u.Email == email);

        if (emailExists)
        {
            return Conflict(new
            {
                message = "This email is already registered."
            });
        }

        // Each new registration creates a separate tenant.
        bool tenantExists = await _context.Tenants
            .AnyAsync(t => t.Name.ToLower() == tenantName.ToLower());

        if (tenantExists)
        {
            return Conflict(new
            {
                message = "This tenant name already exists."
            });
        }

        var tenant = new Tenant
        {
            Name = tenantName
        };

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Tenant = tenant
        };

        user.PasswordHash = _passwordHasher.HashPassword(
            user,
            request.Password
        );

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return StatusCode(201, new
        {
            message = "Registration successful.",
            userId = user.Id,
            fullName = user.FullName,
            email = user.Email,
            tenantId = user.TenantId,
            tenantName = tenant.Name
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        string email = request.Email.Trim().ToLowerInvariant();

        var user = await _context.Users
            .Include(u => u.Tenant)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
        {
            return Unauthorized(new
            {
                message = "Invalid email or password."
            });
        }

        var passwordResult = _passwordHasher.VerifyHashedPassword(
            user,
            user.PasswordHash,
            request.Password
        );

        if (passwordResult == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new
            {
                message = "Invalid email or password."
            });
        }

        // Update last login time.
        user.LastLoginAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Create JWT claims.
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim("TenantId", user.TenantId.ToString())
        };

        var key = new SymmetricSecurityKey(
            Convert.FromBase64String(
                _configuration["Jwt:Key"]!
            )
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        const int expiresIn = 3600;

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddSeconds(expiresIn),
            signingCredentials: credentials
        );

        string jwtToken = new JwtSecurityTokenHandler()
            .WriteToken(token);

        return Ok(new AuthResponse
        {
            Token = jwtToken,
            ExpiresIn = expiresIn,
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            TenantId = user.TenantId,
            TenantName = user.Tenant?.Name ?? string.Empty
        });
    }
}
