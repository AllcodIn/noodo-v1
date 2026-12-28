package bf.noodo.api.epargne;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "budgets")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Budget {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private Long utilisateurId;
    @Column(nullable = false)
    private String categorie;
    @Column(nullable = false)
    private Long plafondFcfa;
}
