using DotLink.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;
using Xunit;
using System.Threading.Tasks;

namespace DotLink.Tests
{
    public class IntegrationTestBase : IAsyncLifetime
    {
        private readonly PostgreSqlContainer _dbContainer;

        public IntegrationTestBase()
        {
            _dbContainer = new PostgreSqlBuilder()
                .WithImage("postgres:16-alpine")
                .WithDatabase("dotlink_test_db")
                .WithUsername("postgres")
                .WithPassword("postgres")
                .Build();
        }

        public async Task InitializeAsync()
        {
            await _dbContainer.StartAsync();
        }

        public async Task DisposeAsync()
        {
            await _dbContainer.DisposeAsync();
        }

        protected DotLinkDbContext CreateDbContext()
        {
            var options = new DbContextOptionsBuilder<DotLinkDbContext>()
                .UseNpgsql(_dbContainer.GetConnectionString())
                .Options;

            var context = new DotLinkDbContext(options);
            context.Database.EnsureCreated();
            
            return context;
        }
    }
}
