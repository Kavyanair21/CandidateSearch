using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CandidateSearch.API.Migrations
{
    /// <inheritdoc />
    public partial class AddCandidateLastLogin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "LastLoginAt",
                table: "Candidates",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LastLoginAt",
                table: "Candidates");
        }
    }
}
