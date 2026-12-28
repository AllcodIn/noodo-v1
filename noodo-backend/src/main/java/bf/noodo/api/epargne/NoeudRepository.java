package bf.noodo.api.epargne;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoeudRepository extends JpaRepository<NoeudEpargne, Long> {
    List<NoeudEpargne> findByUtilisateurIdOrderByIdDesc(Long utilisateurId);
    long countByUtilisateurIdAndTypeAndActifTrue(Long utilisateurId, String type);
}
