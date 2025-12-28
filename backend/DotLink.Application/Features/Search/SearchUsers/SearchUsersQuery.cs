using DotLink.Application.DTOs;
using MediatR;
using System.Collections.Generic;

namespace DotLink.Application.Features.Search.SearchUsers
{
    public class SearchUsersQuery : IRequest<List<UserDTOPartial>>
    {
        public string Query { get; set; }
    }
}
