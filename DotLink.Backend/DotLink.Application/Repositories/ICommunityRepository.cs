using DotLink.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DotLink.Application.Repositories
{
    public interface ICommunityRepository
    {
        Task<Community?> GetByIdAsync(Guid id);
        Task<Community?> GetByNameAsync(string name);
        Task<IEnumerable<Community>> SearchAsync(string query, int page = 1, int pageSize = 20);
        Task<IEnumerable<Community>> GetTrendingAsync(int count = 10);
        Task<IEnumerable<Community>> GetUserCommunitiesAsync(Guid userId);
        Task<Community> AddAsync(Community community);
        Task UpdateAsync(Community community);
        Task DeleteAsync(Guid id);
        
        // Membership
        Task<CommunityMember?> GetMemberAsync(Guid communityId, Guid userId);
        Task<IEnumerable<CommunityMember>> GetMembersAsync(Guid communityId, int page = 1, int pageSize = 50);
        Task<int> GetMemberCountAsync(Guid communityId);
        Task AddMemberAsync(CommunityMember member);
        Task UpdateMemberAsync(CommunityMember member);
        Task RemoveMemberAsync(Guid communityId, Guid userId);
    }
}
