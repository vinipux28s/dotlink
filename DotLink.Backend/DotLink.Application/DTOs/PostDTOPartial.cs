using System;

namespace DotLink.Application.DTOs
{
    public class PostDTOPartial
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? ContentHtml { get; set; } // Markdown rendered to HTML
        public string? Tags { get; set; }
        public string? Community { get; set; }
        public string? MediaItems { get; set; }
        public int SharesCount { get; set; }
        public int UpVotes { get; set; }
        public int DownVotes { get; set; }
        public int CommentsCount { get; set; }
        public UserDTOPartial Owner { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
    }
}