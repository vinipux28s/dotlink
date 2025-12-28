using System;

namespace DotLink.Application.DTOs
{
    public class CommunityDTO
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? IconUrl { get; set; }
        public string? BannerUrl { get; set; }
        public int MemberCount { get; set; }
        public int PostCount { get; set; }
        public bool IsPrivate { get; set; }
        public bool IsNsfw { get; set; }
        public string? Rules { get; set; }
        public DateTime CreatedAt { get; set; }
        public UserDTOPartial? Creator { get; set; }
        public bool IsMember { get; set; }
        public string? MemberRole { get; set; }
    }

    public class CommunityDTOPartial
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string? IconUrl { get; set; }
        public int MemberCount { get; set; }
    }
}
