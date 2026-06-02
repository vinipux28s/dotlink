using System;

namespace DotLink.Domain.Entities
{
    public enum CommunityRole
    {
        Member = 0,
        Moderator = 1,
        Admin = 2
    }

    public class CommunityMember
    {
        public Guid CommunityId { get; private set; }
        public Guid UserId { get; private set; }
        public CommunityRole Role { get; private set; }
        public DateTime JoinedAt { get; private set; }
        public bool IsBanned { get; private set; }
        public string? BanReason { get; private set; }
        
        public virtual Community Community { get; private set; } = null!;
        public virtual User User { get; private set; } = null!;

        private CommunityMember() { } // EF Core constructor

        public CommunityMember(Guid communityId, Guid userId, CommunityRole role = CommunityRole.Member)
        {
            CommunityId = communityId;
            UserId = userId;
            Role = role;
            JoinedAt = DateTime.UtcNow;
            IsBanned = false;
        }

        public void SetRole(CommunityRole role)
        {
            Role = role;
        }

        public void Ban(string? reason = null)
        {
            IsBanned = true;
            BanReason = reason;
        }

        public void Unban()
        {
            IsBanned = false;
            BanReason = null;
        }
    }
}
