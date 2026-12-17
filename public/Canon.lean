def reparto (s : Nat) : Nat × Nat × Nat × Nat :=
  (s * 10, s * 25, s * 40, s * 25)

def poolLocal (s : Nat) : Nat := (reparto s).1
def poolProvincia (s : Nat) : Nat := (reparto s).2.1
def poolDepartamento (s : Nat) : Nat := (reparto s).2.2.1
def poolRegion (s : Nat) : Nat := (reparto s).2.2.2

theorem reparto_conserva (s : Nat) :
    poolLocal s + poolProvincia s + poolDepartamento s + poolRegion s = 100 * s := by
  simp [poolLocal, poolProvincia, poolDepartamento, poolRegion, reparto]
  omega

theorem reparto_porcentajes (s : Nat) :
    poolLocal s * 100 = 10 * (100 * s) ∧
    poolProvincia s * 100 = 25 * (100 * s) ∧
    poolDepartamento s * 100 = 40 * (100 * s) ∧
    poolRegion s * 100 = 25 * (100 * s) := by
  simp [poolLocal, poolProvincia, poolDepartamento, poolRegion, reparto]
  omega

theorem pool_local (s : Nat) :
    poolLocal s = s * 10 ∧
    poolLocal s * 10 = 100 * s ∧
    poolLocal s + poolProvincia s = s * 35 := by
  simp [poolLocal, poolProvincia, reparto]
  omega

theorem reparto_orden (s : Nat) :
    poolLocal s ≤ poolProvincia s ∧
    poolProvincia s ≤ poolDepartamento s ∧
    poolRegion s = poolProvincia s := by
  simp [poolLocal, poolProvincia, poolDepartamento, poolRegion, reparto]
  omega
