using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Text;
using System.Threading.Tasks;
using DotLink.Application.DTOs;
using DotLink.Domain.Entities;
using DotLink.Application.Services;

namespace DotLink.Infrastructure.Services
{
    public class DTOMapperService : IDTOMapperService
    {
        public DTOMapperService() { }

        public UserDTO MapToUserDTO(User user)
        {
            return new UserDTO
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Bio = user.Bio,
                ProfilePictureKey = user.ProfilePictureKey,
                CoverImageKey = user.CoverImageKey,
                Location = user.Location,
                Website = user.Website,
                Skills = user.Skills,
                IsVerified = user.IsVerified,
                Karma = user.Karma,
                FollowersCount = user.Followers?.Count ?? 0,
                FollowingCount = user.Following?.Count ?? 0,
                CreatedAt = user.CreatedAt
            };
        }

        public UserDTOPartial MapToUserDTOPartial(User user)
        {
            return new UserDTOPartial
            {
                Id = user.Id,
                Username = user.Username,
                ProfilePictureKey = user.ProfilePictureKey,
                IsVerified = user.IsVerified,
                FollowersCount = user.Followers?.Count ?? 0
            };
        }

        public PostDTO MapToPostDTO(Post post)
        {
            return new PostDTO
            {
                Id = post.Id,
                Title = post.Title,
                Content = post.Content,
                Tags = post.Tags,
                Community = post.Community,
                ScheduledDate = post.ScheduledDate,
                SharesCount = post.SharesCount,
                MediaItems = post.MediaItems,
                Owner = MapToUserDTOPartial(post.Owner),
                CreatedAt = post.CreatedAt,
                UpdatedAt = post.UpdatedAt ?? post.CreatedAt,
            };
        }

        public PostDTOPartial MapToPostDTOPartial(Post post)
        {
            return new PostDTOPartial
            {
                Id = post.Id,
                Title = post.Title,
                Content = post.Content,
                Owner = MapToUserDTOPartial(post.Owner),
                CreatedAt = post.CreatedAt,
            };
        }

        public CommentDTO MapToCommentDTO(Comment comment)
        {
            return new CommentDTO
            {
                Id = comment.Id,
                Content = comment.Content,
                Owner = MapToUserDTOPartial(comment.Owner),
                CreatedAt = comment.CreatedAt
            };
        }
    }
}
