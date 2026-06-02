using MediatR;
using System;
using System.Collections.Generic;

namespace DotLink.Application.Features.Users.GetUserStats
{
    public class GetUserStatsQuery : IRequest<List<UserActivityStatDTO>>
    {
        public Guid UserId { get; set; }
    }
}
