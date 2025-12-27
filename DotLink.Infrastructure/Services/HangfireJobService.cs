using DotLink.Application.Services;
using Hangfire;
using System;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace DotLink.Infrastructure.Services
{
    public class HangfireJobService : IBackgroundJobService
    {
        public void Enqueue(Expression<Action> methodCall)
        {
            BackgroundJob.Enqueue(methodCall);
        }

        public void Enqueue(Expression<Func<Task>> methodCall)
        {
            BackgroundJob.Enqueue(methodCall);
        }
    }
}
