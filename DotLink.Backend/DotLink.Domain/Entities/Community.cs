using System;
using System.Collections.Generic;

namespace DotLink.Domain.Entities
{
    public class Community
    {
        public Guid Id { get; private set; }
        public string Name { get; private set; } = string.Empty;
        public string DisplayName { get; private set; } = string.Empty;
        public string? Description { get; private set; }
        public string? IconUrl { get; private set; }
        public string? BannerUrl { get; private set; }
        public Guid CreatorId { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public bool IsPrivate { get; private set; }
        public bool IsNsfw { get; private set; }
        public string? Rules { get; private set; }
        
        public virtual User Creator { get; private set; } = null!;
        public virtual ICollection<CommunityMember> Members { get; private set; } = new List<CommunityMember>();
        public virtual ICollection<Post> Posts { get; private set; } = new List<Post>();

        private Community() { } // EF Core constructor

        public Community(Guid id, string name, string displayName, Guid creatorId, string? description = null)
        {
            Id = id;
            Name = name.ToLowerInvariant().Replace(" ", "-");
            DisplayName = displayName;
            Description = description;
            CreatorId = creatorId;
            CreatedAt = DateTime.UtcNow;
            IsPrivate = false;
            IsNsfw = false;
        }

        public void UpdateDescription(string? description)
        {
            Description = description;
        }

        public void UpdateIcon(string? iconUrl)
        {
            IconUrl = iconUrl;
        }

        public void UpdateBanner(string? bannerUrl)
        {
            BannerUrl = bannerUrl;
        }

        public void SetRules(string? rules)
        {
            Rules = rules;
        }

        public void SetPrivate(bool isPrivate)
        {
            IsPrivate = isPrivate;
        }

        public void SetNsfw(bool isNsfw)
        {
            IsNsfw = isNsfw;
        }
    }
}
