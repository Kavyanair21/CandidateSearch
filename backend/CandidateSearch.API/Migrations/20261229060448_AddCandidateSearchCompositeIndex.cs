using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CandidateSearch.API.Migrations
{
    /// <inheritdoc />
    public partial class AddCandidateSearchCompositeIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Candidates_TenantId",
                table: "Candidates");

            migrationBuilder.CreateIndex(
                name: "IX_Candidates_TenantId_CreatedAt_Id",
                table: "Candidates",
                columns: new[] { "TenantId", "CreatedAt", "Id" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Candidates_TenantId_CreatedAt_Id",
                table: "Candidates");

            migrationBuilder.CreateIndex(
                name: "IX_Candidates_TenantId",
                table: "Candidates",
                column: "TenantId");
        }
    }
}
