"""Career Studio exercises. Implement these functions; run the tests."""
from decimal import Decimal
from typing import Mapping, Sequence, Any

def token_cost(input_tokens: int, output_tokens: int, input_rate: Decimal, output_rate: Decimal) -> Decimal:
    """Rates are USD per million tokens. Reject negative/non-integer counts and negative/nonfinite rates."""
    raise NotImplementedError

def retrieve(documents: Sequence[Mapping[str, str]], tenant: str, query: str, k: int) -> list[str]:
    """Return document IDs for exact case-folded word overlaps (split on whitespace).
    Filter by tenant first. Rank by decreasing unique overlap, then ascending ID.
    Exclude zero-overlap docs. Reject negative k; k=0 returns [].
    """
    raise NotImplementedError

def authorize_action(*, tenant: str, resource_tenant: str, approved: bool, amount: Decimal, remaining: Decimal, key: str, seen: set[str]) -> bool:
    """Pure policy predicate: same nonempty tenant, explicit approval, finite nonnegative
    amount and remaining, amount <= remaining, nonempty unseen key. No side effects.
    Production callers must reserve budget and replay key atomically with execution.
    """
    raise NotImplementedError
