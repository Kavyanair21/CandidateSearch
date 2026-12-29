using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CandidateSearch.API.Migrations
{
    public partial class AddCandidateSearchTrigramIndexes : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                CREATE EXTENSION IF NOT EXISTS pg_trgm;

                CREATE INDEX "IX_Candidates_FullName_Trgm"
                ON "Candidates"
                USING GIN (LOWER("FullName") gin_trgm_ops);

                CREATE INDEX "IX_Candidates_Email_Trgm"
                ON "Candidates"
                USING GIN (LOWER("Email") gin_trgm_ops);
                """
            );
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DROP INDEX IF EXISTS "IX_Candidates_FullName_Trgm";
                DROP INDEX IF EXISTS "IX_Candidates_Email_Trgm";
                """
            );
        }
    }
}