# CandidateSearch



A multi-tenant candidate search application designed to search, filter, sort, and paginate candidate records efficiently using a React frontend, ASP.NET Core Web API, and PostgreSQL database.



## Overview



CandidateSearch is a web-based application that allows authenticated users to search candidate records within their own tenant. It supports multiple search criteria, date-range filtering, sorting, and pagination.



The backend uses Entity Framework Core with PostgreSQL and includes database indexing and query optimizations to support large datasets.



## Key Features



### Authentication and Multi-Tenancy

- User registration and login.

- Password hashing.

- JWT-based authentication.

- Tenant-specific candidate data access.

- Tenant isolation to prevent users from accessing other tenants' candidate records.



### Candidate Search and Filtering

- Search candidates by name or email.

- Filter by minimum and maximum age.

- Filter by gender and location.

- Filter by one or more education qualifications.

- Filter by candidate creation date.

- Filter by last login date.

- Combine multiple filters in a single search.



### Sorting and Pagination

- Sort by candidate name, age, location, creation date, and last login date.

- Ascending and descending sorting.

- Configurable pagination.

- Deterministic secondary sorting using candidate ID.



### Database and Performance

- PostgreSQL database.

- Entity Framework Core for data access.

- Composite database indexes.

- Trigram indexes for name and email searches.

- Query optimization for large candidate datasets.



## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React 19, TypeScript |

| Build Tool | Vite |

| Backend | ASP.NET Core .NET 10 |

| Database | PostgreSQL |

| ORM | Entity Framework Core |

| Authentication | JWT Bearer |

| Database Provider | Npgsql |

| Version Control | Git and GitHub |



## Project Structure



```text

CandidateSearch/

â”œâ”€â”€ backend/

â”‚   â””â”€â”€ CandidateSearch.API/

â”‚       â”œâ”€â”€ Controllers/

â”‚       â”œâ”€â”€ Data/

â”‚       â”œâ”€â”€ DTOs/

â”‚       â”œâ”€â”€ Migrations/

â”‚       â”œâ”€â”€ Models/

â”‚       â”œâ”€â”€ Program.cs

â”‚       â””â”€â”€ CandidateSearch.API.csproj

â”‚

â”œâ”€â”€ frontend/

â”‚   â””â”€â”€ candidate-search-ui/

â”‚       â”œâ”€â”€ src/

â”‚       â”‚   â”œâ”€â”€ assets/

â”‚       â”‚   â”œâ”€â”€ services/

â”‚       â”‚   â”‚   â””â”€â”€ api.ts

â”‚       â”‚   â”œâ”€â”€ App.tsx

â”‚       â”‚   â”œâ”€â”€ App.css

â”‚       â”‚   â”œâ”€â”€ index.css

â”‚       â”‚   â””â”€â”€ main.tsx

â”‚       â”œâ”€â”€ package.json

â”‚       â””â”€â”€ vite.config.ts

â”‚

â”œâ”€â”€ documentation/

â”œâ”€â”€ .gitignore

â””â”€â”€ README.md

```



## API Endpoints



| Method | Endpoint | Description | Authentication |

|---|---|---|---|

| POST | `/api/auth/register` | Register a new user | No |

| POST | `/api/auth/login` | Authenticate and obtain JWT | No |

| GET | `/api/candidates/search` | Search and filter candidates | Yes |

| GET | `/api/testauth/protected` | Test protected API access | Yes |



The candidate search endpoint accepts search criteria, filters, pagination, and sorting parameters.



## Prerequisites



Install the following before running the project:



- .NET 10 SDK

- Node.js and npm

- PostgreSQL

- Git



## Setup Instructions



### 1. Clone the Repository



```bash

git clone https://github.com/Kavyanair21/CandidateSearch.git

cd CandidateSearch

```



### 2. Configure the Backend



Navigate to the backend project:



```bash

cd backend/CandidateSearch.API

```



Configure the database connection and JWT settings using .NET User Secrets:



```bash

dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=CandidateSearchDB;Username=YOUR\_USERNAME;Password=YOUR\_PASSWORD"



dotnet user-secrets set "Jwt:Key" "YOUR\_BASE64\_ENCODED\_32\_BYTE\_SECRET"



dotnet user-secrets set "Jwt:Issuer" "CandidateSearch.API"



dotnet user-secrets set "Jwt:Audience" "CandidateSearch.Client"

```



Generate a suitable JWT key locally using:



```powershell

$key = [byte[]]::new(64)

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($key)
$rng.Dispose()

[Convert]::ToBase64String($key)

```



Use the generated Base64 value as your JWT key. Keep it private.



### 3. Apply Database Migrations



Ensure PostgreSQL is running and the database is configured.



```bash

dotnet ef database update

```



If the EF CLI tool is not installed:



```bash

dotnet tool install --global dotnet-ef

```



### 4. Run the Backend



From the backend project directory:



```bash

dotnet run

```



Backend URL:



`http://localhost:5157`



### 5. Run the Frontend



Open another terminal from the repository root:



```bash

cd frontend/candidate-search-ui

npm install

npm run dev

```



Frontend URL:



`http://localhost:5173`



## Performance and Database Optimization



The application was tested with a large candidate dataset, including a 10-million-record tenant dataset.



Performance-related implementation includes:



- Composite indexes for tenant-scoped candidate queries.

- Trigram indexes for name and email text searches.

- Additional composite indexing for education filtering and candidate creation-date ordering.

- Query optimization for combined search and filtering operations.

- Secondary ID sorting to ensure consistent pagination ordering.



Performance measurements depend on database configuration, hardware, query parameters, and dataset size.



## Security Considerations



- Passwords are stored using password hashing.

- JWT authentication protects candidate search endpoints.

- Tenant ID is obtained from authenticated user claims.

- Database connection strings and JWT secrets should be stored outside source control.

- Private configuration files are excluded through `.gitignore`.



## Future Improvements



- Automated unit and integration testing.

- Advanced query performance monitoring.

- Improved deep-pagination strategies.

- Deployment and production environment configuration.

- Enhanced application monitoring and logging.



## Author



*\*Kavya S Nair\*\*



GitHub: \[Kavyanair21](https://github.com/Kavyanair21)



Project Repository: \[CandidateSearch](https://github.com/Kavyanair21/CandidateSearch)
