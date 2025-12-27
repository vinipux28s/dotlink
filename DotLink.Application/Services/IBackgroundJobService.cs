using System;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace DotLink.Application.Services
{
    public interface IBackgroundJobService
    {
        void Enqueue(Expression<Action> methodCall);
        void Enqueue(Expression<Func<Task>> methodCall);
    }
}
