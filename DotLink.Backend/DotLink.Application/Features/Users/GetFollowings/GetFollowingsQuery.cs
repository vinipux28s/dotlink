using DotLink.Application.DTOs;
using MediatR;
using System;
using System.Collections.Generic;

namespace DotLink.Application.Features.Users.GetFollowings
{
    public class GetFollowingsQuery : IRequest<List<UserDTOPartial>>
    {
        public Guid UserId { get; set; }
    }
}
