package bf.noodo.api.epargne;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "noeuds_epargne")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NoeudEpargne {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long utilisateurId;
    @Column(nullable = false)
    private String type; // NOEUD ou TONTINE
    @Column(nullable = false)
    private String nom;
    @Column(nullable = false)
    private Long objectifFcfa;
    @Builder.Default
    @Column(nullable = false)
    private Long montantEpargne = 0L;
    private LocalDate dateEcheance;
    @Builder.Default
    private boolean actif = true;

    public int getPourcentage() {
        if (objectifFcfa == null || objectifFcfa == 0) return 0;
        return (int) Math.min(100, (montantEpargne * 100) / objectifFcfa);
    }

    public String getMention() {
        return "Suivi déclaratif : NOODO ne détient aucun argent réel.";
    }
}
