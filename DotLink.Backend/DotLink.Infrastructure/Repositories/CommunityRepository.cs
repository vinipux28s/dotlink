using DotLink.Domain.Entities;
using DotLink.Infrastructure.Data;
using DotLink.Application.Repositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace DotLink.Infrastructure.Repositories
{
    public class CommunityRepository : ICommunityRepository
    {
        private readonly DotLinkDbContext _context;

        public CommunityRepository(DotLinkDbContext context)
        {
            _context = context;
        }

        public async Task<Community?> GetByIdAsync(Guid id)
        {
            return await _context.Communities
                .Include(c => c.Creator)
                .Include(c => c.Members)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<Community?> GetByNameAsync(string name)
        {
            var normalizedName = name.ToLowerInvariant();
            return await _context.Communities
                .Include(c => c.Creator)
                .Include(c => c.Members)
                .FirstOrDefaultAsync(c => c.Name == normalizedName);
        }

        public async Task<IEnumerable<Community>> SearchAsync(string query, int page = 1, int pageSize = 20)
        {
            var normalizedQuery = query.ToLowerInvariant();
            return await _context.Communities
                .Include(c => c.Creator)
                .Where(c => c.Name.Contains(normalizedQuery) || 
                           c.DisplayName.ToLower().Contains(normalizedQuery) ||
                           (c.Description != null && c.Description.ToLower().Contains(normalizedQuery)))
                .OrderByDescending(c => c.Members.Count)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<IEnumerable<Community>> GetTrendingAsync(int count = 10)
        {
            // Get communities with most recent posts/activity
            return await _context.Communities
                .Include(c => c.Creator)
                .OrderByDescending(c => c.Members.Count)
                .ThenByDescending(c => c.CreatedAt)
                .Take(count)
                .ToListAsync();
        }

        public async Task<IEnumerable<Community>> GetUserCommunitiesAsync(Guid userId)
        {
            return await _context.CommunityMembers
                .Where(m => m.UserId == userId && !m.IsBanned)
                .Include(m => m.Community)
                    .ThenInclude(c => c.Creator)
                .Select(m => m.Community)
                .ToListAsync();
        }

        public async Task<Community> AddAsync(Community community)
        {
            _context.Communities.Add(community);
            await _context.SaveChangesAsync();
            return community;
        }

        public async Task UpdateAsync(Community community)
        {
            _context.Communities.Update(community);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Guid id)
        {
            var community = await _context.Communities.FindAsync(id);
            if (community != null)
            {
                _context.Communities.Remove(community);
                await _context.SaveChangesAsync();
            }
        }

        // Membership methods
        public async Task<CommunityMember?> GetMemberAsync(Guid communityId, Guid userId)
        {
            return await _context.CommunityMembers
                .Include(m => m.User)
                .FirstOrDefaultAsync(m => m.CommunityId == communityId && m.UserId == userId);
        }

        public async Task<IEnumerable<CommunityMember>> GetMembersAsync(Guid communityId, int page = 1, int pageSize = 50)
        {
            return await _context.CommunityMembers
                .Include(m => m.User)
                .Where(m => m.CommunityId == communityId && !m.IsBanned)
                .OrderByDescending(m => m.Role)
                .ThenBy(m => m.JoinedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<int> GetMemberCountAsync(Guid communityId)
        {
            return await _context.CommunityMembers
                .CountAsync(m => m.CommunityId == communityId && !m.IsBanned);
        }

        public async Task AddMemberAsync(CommunityMember member)
        {
            _context.CommunityMembers.Add(member);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateMemberAsync(CommunityMember member)
        {
            _context.CommunityMembers.Update(member);
            await _context.SaveChangesAsync();
        }

        public async Task RemoveMemberAsync(Guid communityId, Guid userId)
        {
            var member = await _context.CommunityMembers
                .FirstOrDefaultAsync(m => m.CommunityId == communityId && m.UserId == userId);
            
            if (member != null)
            {
                _context.CommunityMembers.Remove(member);
                await _context.SaveChangesAsync();
            }
        }
    }
}
