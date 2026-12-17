def renta (s : Nat) : Nat :=
  8 * s + 6 * (s - 27500) + 3 * (s - 110000) + 3 * (s - 192500) + 10 * (s - 247500)

theorem renta_cero : renta 0 = 0 := by decide

theorem renta_cinco_uit : renta 27500 = 220000 := by decide

theorem renta_veinte_uit : renta 110000 = 1375000 := by decide

theorem renta_treinta_y_cinco_uit : renta 192500 = 2777500 := by decide

theorem renta_cuarenta_y_cinco_uit : renta 247500 = 3877500 := by decide

theorem renta_tope : renta 330000 = 6352500 := by decide

theorem salto_cinco_uit : renta 27501 - renta 27500 = 14 := by decide

theorem salto_veinte_uit : renta 110001 - renta 110000 = 17 := by decide

theorem salto_treinta_y_cinco_uit : renta 192501 - renta 192500 = 20 := by decide

theorem salto_cuarenta_y_cinco_uit : renta 247501 - renta 247500 = 30 := by decide

theorem incremento_maximo (s : Nat) : renta (s + 1) ≤ renta s + 30 := by
  unfold renta
  omega

theorem impuesto_limite (s : Nat) : renta s ≤ 30 * s := by
  unfold renta
  omega

theorem neto_al_menos_setenta (s : Nat) : 70 * s ≤ 100 * s - renta s := by
  have h := impuesto_limite s
  omega

theorem neto_siguiente (s : Nat) : 100 * s - renta s + 70 ≤ 100 * (s + 1) - renta (s + 1) := by
  have h := incremento_maximo s
  have h2 := impuesto_limite s
  omega

theorem neto_cinco_uit : 100 * 27500 - renta 27500 = 2530000 := by decide

theorem neto_siguiente_maximo (s : Nat) :
    100 * (s + 1) - renta (s + 1) ≤ 100 * s - renta s + 92 := by
  have h : renta s + 8 ≤ renta (s + 1) := by
    unfold renta
    omega
  have ht := impuesto_limite s
  omega
