def descuentos (s prima comision : Nat) : Nat × Nat :=
  (13 * s, 10 * s + s * (prima + comision) / 100)

theorem afp_inferior (s prima comision : Nat) (hs : 0 < s) (h : prima + comision < 300) :
    (descuentos s prima comision).2 < (descuentos s prima comision).1 := by
  unfold descuentos
  have h1 : s * (prima + comision) < s * 300 := Nat.mul_lt_mul_of_pos_left h hs
  omega

theorem afp_inferior_o_igual (s prima comision : Nat) (h : prima + comision ≤ 300) :
    (descuentos s prima comision).2 ≤ (descuentos s prima comision).1 := by
  unfold descuentos
  have h1 : s * (prima + comision) ≤ s * 300 := Nat.mul_le_mul_left s h
  omega

theorem onp_inferior_o_igual (s prima comision : Nat) (h : 300 ≤ prima + comision) :
    (descuentos s prima comision).1 ≤ (descuentos s prima comision).2 := by
  unfold descuentos
  have h1 : s * 300 ≤ s * (prima + comision) := Nat.mul_le_mul_left s h
  omega

theorem onp_inferior (s prima comision : Nat) (hs : 100 ≤ s) (h : 300 < prima + comision) :
    (descuentos s prima comision).1 < (descuentos s prima comision).2 := by
  unfold descuentos
  have h1 : s * 301 ≤ s * (prima + comision) := Nat.mul_le_mul_left s (by omega)
  have h2 : s * 300 + 100 ≤ s * 301 := by omega
  omega

theorem iguales (s prima comision : Nat) (h : prima + comision = 300) :
    (descuentos s prima comision).1 = (descuentos s prima comision).2 := by
  unfold descuentos
  rw [h]
  omega

theorem afp_inferior_iff (s prima comision : Nat) (hs : 0 < s) :
    (descuentos s prima comision).2 < (descuentos s prima comision).1 ↔
      prima + comision < 300 := by
  constructor
  · intro h
    rcases Nat.lt_trichotomy (prima + comision) 300 with hlt | heq | hgt
    · exact hlt
    · have hsame := iguales s prima comision heq
      omega
    · have hge := onp_inferior_o_igual s prima comision (by omega)
      omega
  · exact afp_inferior s prima comision hs

theorem onp_inferior_iff (s prima comision : Nat) (hs : 100 ≤ s) :
    (descuentos s prima comision).1 < (descuentos s prima comision).2 ↔
      300 < prima + comision := by
  constructor
  · intro h
    rcases Nat.lt_trichotomy (prima + comision) 300 with hlt | heq | hgt
    · have hle := afp_inferior_o_igual s prima comision (by omega)
      omega
    · have hsame := iguales s prima comision heq
      omega
    · exact hgt
  · exact onp_inferior s prima comision hs

theorem equilibrio_iff (s prima comision : Nat) (hs : 100 ≤ s) :
    (descuentos s prima comision).1 = (descuentos s prima comision).2 ↔
      prima + comision = 300 := by
  constructor
  · intro h
    rcases Nat.lt_trichotomy (prima + comision) 300 with hlt | heq | hgt
    · have hlt' := afp_inferior s prima comision (by omega) hlt
      omega
    · exact heq
    · have hgt' := onp_inferior s prima comision hs hgt
      omega
  · exact iguales s prima comision

theorem planilla (s prima comision : Nat) (hs : 1200 ≤ s) :
    ((descuentos s prima comision).2 < (descuentos s prima comision).1 ↔ prima + comision < 300) ∧
    ((descuentos s prima comision).1 < (descuentos s prima comision).2 ↔ 300 < prima + comision) ∧
    ((descuentos s prima comision).1 = (descuentos s prima comision).2 ↔ prima + comision = 300) :=
  ⟨afp_inferior_iff s prima comision (by omega),
   onp_inferior_iff s prima comision (by omega),
   equilibrio_iff s prima comision (by omega)⟩

theorem ejemplo_afp : (descuentos 3000 137 155).2 < (descuentos 3000 137 155).1 := by decide

theorem ejemplo_igual : (descuentos 3000 145 155).1 = (descuentos 3000 145 155).2 := by decide

theorem ejemplo_onp : (descuentos 3000 155 155).1 < (descuentos 3000 155 155).2 := by decide
