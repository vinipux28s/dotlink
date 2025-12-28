using DotLink.Application.DTOs;
using DotLink.Application.Repositories;
using DotLink.Application.Services;
using MediatR;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Search.SearchUsers
{
    public class SearchUsersQueryHandler : IRequestHandler<SearchUsersQuery, List<UserDTOPartial>>
    {
        private readonly IUserRepository _userRepository;
        private readonly IDTOMapperService _dtoMapper;

        public SearchUsersQueryHandler(IUserRepository userRepository, IDTOMapperService dtoMapper)
        {
            _userRepository = userRepository;
            _dtoMapper = dtoMapper;
        }

        public async Task<List<UserDTOPartial>> Handle(SearchUsersQuery request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Query))
                return new List<UserDTOPartial>();

            var users = await _userRepository.SearchUsersAsync(request.Query.ToLower());
            return users.Select(u => _dtoMapper.MapToUserDTOPartial(u)).ToList();
        }
    }
}
