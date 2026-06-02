using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Users.GetFollowings
{
    public class GetFollowingsQueryHandler : IRequestHandler<GetFollowingsQuery, List<UserDTOPartial>>
    {
        private readonly IUserRepository _userRepository;
        private readonly IDTOMapperService _mapperService;

        public GetFollowingsQueryHandler(IUserRepository userRepository, IDTOMapperService mapperService)
        {
            _userRepository = userRepository;
            _mapperService = mapperService;
        }

        public async Task<List<UserDTOPartial>> Handle(GetFollowingsQuery request, CancellationToken cancellationToken)
        {
            var followings = await _userRepository.GetFollowingsAsync(request.UserId);
            var result = new List<UserDTOPartial>();
            
            foreach (var follow in followings)
            {
                var user = await _userRepository.GetByIdAsync(follow.FolloweeId);
                if (user != null)
                {
                    result.Add(_mapperService.MapToUserDTOPartial(user));
                }
            }
            
            return result;
        }
    }
}
