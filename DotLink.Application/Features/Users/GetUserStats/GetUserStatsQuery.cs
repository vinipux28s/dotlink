using MediatR;
using System;
using System.Collections.Generic;

namespace DotLink.Application.Features.Users.GetUserStats
{
    public class UserActivityStatDTO
    {
        public string Month { get; set; }
        public int Posts { get; set; }
        public int Karma { get; set; }
    }

    public class GetUserStatsQuery : IRequest<List<UserActivityStatDTO>>
    {
        public Guid UserId { get; set; }
    }
}
