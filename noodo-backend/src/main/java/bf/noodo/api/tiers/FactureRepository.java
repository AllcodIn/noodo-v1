package bf.noodo.api.tiers;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FactureRepository extends JpaRepository<Facture, Long> {
    List<Facture> findByUtilisateurIdOrderByEcheanceAsc(Long utilisateurId);
}
