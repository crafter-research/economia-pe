theorem mype_umbral (c u : Nat) :
    (∃ m : Nat, u ≤ m ∧ 100 * m ≤ 8 * c) ↔ 100 * u ≤ 8 * c := by
  constructor
  · rintro ⟨m, hm, htope⟩
    omega
  · intro h
    exact ⟨u, by omega, h⟩

def enDominio (c : Nat) : Prop := 8 * 550000 < c ∧ c ≤ 1000000000000

def admiteTabla (c m : Nat) : Prop :=
  enDominio c ∧ 550000 ≤ m ∧ 100 * m ≤ 8 * c ∧ 1 * c ≤ 100 * m ∧ 100 * m ≤ 4 * c

theorem tabla_completa (c : Nat) :
    (∃ m, admiteTabla c m) ↔ 13750000 ≤ c ∧ c ≤ 1000000000000 := by
  simp only [admiteTabla, enDominio]
  constructor
  · rintro ⟨m, h⟩; omega
  · intro h
    refine ⟨max 550000 ((c + 99) / 100), ?_⟩
    omega

def admiteLey (c m : Nat) : Prop := 550000 ≤ m ∧ 100 * m ≤ 8 * c

theorem zona_de_contraste (c : Nat) (hc : enDominio c) :
    ((∃ m, admiteLey c m) ∧ ¬ ∃ m, admiteTabla c m) ↔
      6875000 ≤ c ∧ c < 13750000 := by
  unfold admiteLey
  rw [mype_umbral, tabla_completa]
  unfold enDominio at hc
  omega

theorem intervalos (c m : Nat) (h : 4500000 ≤ c ∧ c ≤ 17500000) :
    (admiteLey c m ↔ 550000 ≤ m ∧ m ≤ 8 * c / 100) ∧
    (admiteTabla c m ↔ 550000 ≤ m ∧ m ≤ 4 * c / 100) := by
  simp only [admiteTabla, admiteLey, enDominio]
  omega

def topes (s : Nat) := (s * 8, s * 4)

theorem topes_en_centimos (s m : Nat) (h : 45000 ≤ s ∧ s ≤ 175000) :
    (admiteLey (s * 100) m ↔ 550000 ≤ m ∧ m ≤ (topes s).1) ∧
    (admiteTabla (s * 100) m ↔ 550000 ≤ m ∧ m ≤ (topes s).2) := by
  have t := intervalos (s * 100) m (by omega)
  rw [t.1, t.2]
  simp only [topes]
  omega

theorem peso_de_una_uit (a b : Nat) (ha : 0 < a) (hab : a < b) :
    550000 * b > 550000 * a ∧ 0 < a * b := by
  exact ⟨by omega, Nat.mul_pos ha (by omega)⟩

def montosLey (ofertaEnSoles : Nat) : List Nat :=
  List.range' 550000 (8 * ofertaEnSoles + 1 - 550000)

theorem montos_compatibles (s m : Nat) :
    m ∈ montosLey s ↔ admiteLey (s * 100) m := by
  rw [montosLey, List.mem_range']
  unfold admiteLey
  constructor
  · rintro ⟨i, hi, hm⟩
    omega
  · intro h
    exact ⟨m - 550000, by omega, by omega⟩

theorem tres_ofertas :
    (montosLey 68749).length = 0 ∧
    (montosLey 68750).length = 1 ∧
    (montosLey 68751).length = 9 := by
  decide
