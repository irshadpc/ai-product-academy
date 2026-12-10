from decimal import Decimal as D
import unittest
from starter import token_cost, retrieve, authorize_action

class TokenCost(unittest.TestCase):
    def test_exact(self):
        self.assertEqual(token_cost(2000,400,D("2.5"),D("10")),D("0.009"))
    def test_zero(self):
        self.assertEqual(token_cost(0,0,D("2.5"),D("10")),D("0"))
    def test_negative(self):
        with self.assertRaises(ValueError): token_cost(-1,0,D("2.5"),D("10"))
    def test_non_integer(self):
        with self.assertRaises(ValueError): token_cost(1.2,0,D("2.5"),D("10"))
    def test_nonfinite(self):
        with self.assertRaises(ValueError): token_cost(1,1,D("NaN"),D("10"))

class Retrieval(unittest.TestCase):
    docs=[{"id":"B","tenant":"a","text":"refund policy"},{"id":"A","tenant":"a","text":"refund policy rules"},{"id":"X","tenant":"b","text":"refund policy rules"},{"id":"Z","tenant":"a","text":"settlement"}]
    def test_isolation_and_order(self):
        self.assertEqual(retrieve(self.docs,"a","REFUND POLICY",3),["A","B"])
    def test_limit(self):
        self.assertEqual(retrieve(self.docs,"a","refund",1),["A"])
    def test_empty(self):
        self.assertEqual(retrieve(self.docs,"a","refund",0),[])
        self.assertEqual(retrieve(self.docs,"a","unknown",3),[])
    def test_negative(self):
        with self.assertRaises(ValueError): retrieve(self.docs,"a","refund",-1)

class Authorization(unittest.TestCase):
    def check(self,**changes):
        args=dict(tenant="a",resource_tenant="a",approved=True,amount=D("5"),remaining=D("10"),key="k",seen=set())
        args.update(changes)
        return authorize_action(**args)
    def test_allowed(self): self.assertTrue(self.check())
    def test_no_approval(self): self.assertFalse(self.check(approved=False))
    def test_cross_tenant(self): self.assertFalse(self.check(resource_tenant="b"))
    def test_budget(self): self.assertFalse(self.check(amount=D("11")))
    def test_replay(self): self.assertFalse(self.check(seen={"k"}))
    def test_invalid(self):
        self.assertFalse(self.check(amount=D("-1")))
        self.assertFalse(self.check(amount=D("NaN")))
        self.assertFalse(self.check(key=""))

if __name__=="__main__":
    unittest.main()
