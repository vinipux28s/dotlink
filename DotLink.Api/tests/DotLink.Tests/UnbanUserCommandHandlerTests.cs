using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using DotLink.Application.Features.Admin.UnbanUser;
using DotLink.Application.Repositories;
using DotLink.Domain.Entities;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Xunit;

namespace DotLink.Tests
{
    public class UnbanUserCommandHandlerTests
    {
        private class FakeUserRepository : IUserRepository
        {
            private readonly Dictionary<Guid, User> _store = new Dictionary<Guid, User>();
            public bool UnbanCalled { get; private set; }

            public void Add(User user) => _store[user.Id] = user;

            public Task AddAsync(User user)
            {
                Add(user);
                return Task.CompletedTask;
            }

            public Task FollowAsync(Guid followerId, Guid followeeId) => throw new NotImplementedException();
            public Task<List<UserFollow>> GetFollowersAsync(Guid userId) => throw new NotImplementedException();
            public Task<List<UserFollow>> GetFollowingsAsync(Guid userId) => throw new NotImplementedException();
            public Task<User?> GetByEmailAsync(string email) => throw new NotImplementedException();
            public Task<User?> GetByIdAsync(Guid userId)
            {
                _store.TryGetValue(userId, out var user);
                return Task.FromResult(user);
            }

            public Task<User?> GetByUsernameAsync(string username) => throw new NotImplementedException();
            public Task<List<User>> SearchUsersAsync(string searchTerm) => throw new NotImplementedException();
            public Task<bool> IsFollowingAsync(Guid followerId, Guid followeeId) => throw new NotImplementedException();
            public Task<bool> IsUsernameUniqueAsync(string username) => throw new NotImplementedException();

            public Task UnbanAsync(Guid userId)
            {
                if (_store.TryGetValue(userId, out var user))
                {
                    user.Unban();
                    UnbanCalled = true;
                }
                return Task.CompletedTask;
            }

            public Task UnfollowAsync(Guid followerId, Guid followeeId) => throw new NotImplementedException();
            public Task UpdateAsync(User user)
            {
                _store[user.Id] = user;
                return Task.CompletedTask;
            }
        }

        private class NullLogger<T> : ILogger<T>
        {
            public IDisposable BeginScope<TState>(TState state) => NullScope.Instance;
            public bool IsEnabled(LogLevel logLevel) => false;
            public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter) { }

            private class NullScope : IDisposable
            {
                public static NullScope Instance { get; } = new NullScope();
                public void Dispose() { }
            }
        }

        [Fact]
        public async Task Handle_WhenUserExists_CallsRepositoryAndUpdatesCache()
        {
            // Arrange
            var memoryCache = new MemoryCache(new MemoryCacheOptions());
            var repo = new FakeUserRepository();
            var logger = new NullLogger<UnbanUserCommandHandler>();

            var userId = Guid.NewGuid();
            var user = new User(userId, "testuser", "t@example.com", "h");
            user.Ban("test reason");
            await repo.AddAsync(user);

            var handler = new UnbanUserCommandHandler(memoryCache, repo, logger);
            var command = new UnbanUserCommand { UserId = userId };

            // Act
            await handler.Handle(command, CancellationToken.None);

            // Assert
            Assert.True(repo.UnbanCalled, "Expected UnbanAsync to be called on repository.");

            var cacheKey = $"user_ban_status_{userId}";
            Assert.True(memoryCache.TryGetValue(cacheKey, out bool isBanned));
            Assert.False(isBanned);
        }
    }
}
