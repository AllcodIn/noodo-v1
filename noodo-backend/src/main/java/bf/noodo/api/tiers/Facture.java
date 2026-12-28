package bf.noodo.api.tiers;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "factures")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Facture {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long utilisateurId;
    @Column(nullable = false)
    private Long tiersId;
    @Column(nullable = false)
    private String tiersNom;
    @Column(nullable = false)
    private String typeTiers; // CLIENT ou FOURNISSEUR
    @Column(nullable = false)
    private String reference;
    @Column(nullable = false)
    private LocalDate echeance;
    @Column(nullable = false)
    private Long montantTotal;
    @Builder.Default
    @Column(nullable = false)
    private Long montantPaye = 0L;

    public Long getResteAPayer() {
        return Math.max(0L, montantTotal - montantPaye);
    }

    public String getStatut() {
        if (getResteAPayer() == 0L) return "PAYE";
        if (echeance != null && echeance.isBefore(LocalDate.now())) return "EN_RETARD";
        if (montantPaye > 0L) return "PAYE_EN_PARTIE";
        return "CLIENT".equals(typeTiers) ? "A_ENCAISSER" : "A_PAYER";
    }
}
