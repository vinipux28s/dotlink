using MediatR;
using System.Collections.Generic;

namespace DotLink.Application.Features.Trending.GetTrendingTags
{
    public class TrendingTagDTO
    {
        public string Tag { get; set; }
        public int PostCount { get; set; }
    }

    public class GetTrendingTagsQuery : IRequest<List<TrendingTagDTO>>
    {
        public int Count { get; set; } = 5;
    }
}
