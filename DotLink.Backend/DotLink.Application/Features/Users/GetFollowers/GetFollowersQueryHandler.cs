using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Users.GetFollowers
{
    public class GetFollowersQueryHandler : IRequestHandler<GetFollowersQuery, List<UserDTOPartial>>
    {
        private readonly IUserRepository _userRepository;
        private readonly IDTOMapperService _mapperService;

        public GetFollowersQueryHandler(IUserRepository userRepository, IDTOMapperService mapperService)
        {
            _userRepository = userRepository;
            _mapperService = mapperService;
        }

        public async Task<List<UserDTOPartial>> Handle(GetFollowersQuery request, CancellationToken cancellationToken)
        {
            var followers = await _userRepository.GetFollowersAsync(request.UserId);
            var result = new List<UserDTOPartial>();
            
            foreach (var follow in followers)
            {
                var user = await _userRepository.GetByIdAsync(follow.FollowerId);
                if (user != null)
                {
                    result.Add(_mapperService.MapToUserDTOPartial(user));
                }
            }
            
            return result;
        }
    }
}
