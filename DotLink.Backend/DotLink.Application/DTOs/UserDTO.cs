using DotLink.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DotLink.Application.DTOs
{
    public class UserDTO
    {
        public Guid Id { get; set; }
        public string Username { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; }
        public string? Bio { get; set; }
        public string? ProfilePictureKey { get; set; }
        public string? CoverImageKey { get; set; }
        public string? Location { get; set; }
        public string? Website { get; set; }
        public string? Skills { get; set; }
        public bool IsVerified { get; set; }
        public int Karma { get; set; }

        public int FollowersCount { get; set; }
        public int FollowingCount { get; set; }
        public int PostsCount { get; set; }
        public int CommentsCount { get; set; }
        public int CommunitiesCount { get; set; }
        
        public bool TwoFactorEnabled { get; set; }
        public string? Interests { get; set; }

        public DateTime? UpdatedAt { get; set; }
        public DateTime CreatedAt { get; set; }


        public UserDTO()
        {
        }
    }
}
