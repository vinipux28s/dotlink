using DotLink.Application.Repositories;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Trending.GetTrendingTags
{
    public class GetTrendingTagsQueryHandler : IRequestHandler<GetTrendingTagsQuery, List<TrendingTagDTO>>
    {
        private readonly IPostRepository _postRepository;

        public GetTrendingTagsQueryHandler(IPostRepository postRepository)
        {
            _postRepository = postRepository;
        }

        public async Task<List<TrendingTagDTO>> Handle(GetTrendingTagsQuery request, CancellationToken cancellationToken)
        {
            var posts = await _postRepository.GetRecentPostsAsync(0, 1000);
            var recentPosts = posts.Where(p => p.CreatedAt >= DateTime.UtcNow.AddDays(-7));

            var tagCounts = new Dictionary<string, int>();

            foreach (var post in recentPosts)
            {
                if (!string.IsNullOrEmpty(post.Tags))
                {
                    try
                    {
                        var tags = JsonSerializer.Deserialize<List<string>>(post.Tags);
                        if (tags != null)
                        {
                            foreach (var tag in tags)
                            {
                                if (tagCounts.ContainsKey(tag))
                                    tagCounts[tag]++;
                                else
                                    tagCounts[tag] = 1;
                            }
                        }
                    }
                    catch
                    {
                        // Ignore malformed JSON
                    }
                }
            }

            return tagCounts
                .OrderByDescending(kv => kv.Value)
                .Take(request.Count)
                .Select(kv => new TrendingTagDTO { Tag = kv.Key, PostCount = kv.Value })
                .ToList();
        }
    }
}
