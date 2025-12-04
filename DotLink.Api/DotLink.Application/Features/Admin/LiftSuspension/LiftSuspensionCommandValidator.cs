using FluentValidation;

namespace DotLink.Application.Features.Admin.LiftSuspension
{
    public class LiftSuspensionCommandValidator : AbstractValidator<LiftSuspensionCommand>
    {
        public LiftSuspensionCommandValidator()
        {
            RuleFor(x => x.UserId).NotEmpty();
        }
    }
}
