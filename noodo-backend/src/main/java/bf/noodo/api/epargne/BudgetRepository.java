package bf.noodo.api.epargne;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUtilisateurId(Long utilisateurId);
}
