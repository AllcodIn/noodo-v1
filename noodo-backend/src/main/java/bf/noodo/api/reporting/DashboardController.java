package bf.noodo.api.reporting;

import bf.noodo.api.epargne.Budget;
import bf.noodo.api.epargne.BudgetRepository;
import bf.noodo.api.identity.Utilisateur;
import bf.noodo.api.journal.Operation;
import bf.noodo.api.journal.OperationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final OperationRepository opRepo;
    private final BudgetRepository budgetRepo;

    @GetMapping
    public Map<String, Object> getDashboard(@AuthenticationPrincipal Utilisateur u,
                                            @RequestParam(defaultValue = "MOIS") String periode) {
        if ("SEMAINE".equals(periode) && "GRATUIT".equals(u.getOffre())) {
            throw new IllegalStateException("La vue Semaine détaillée est réservée à l'offre Premium.");
        }
        LocalDate aujourdhui = LocalDate.now();
        List<Operation> ops = opRepo.findByUtilisateurIdOrderByDateOpDescIdDesc(u.getId()).stream()
                .filter(o -> "CONFIRME".equals(o.getStatut()))
                .filter(o -> {
                    if ("JOUR".equals(periode)) return o.getDateOp().isEqual(aujourdhui);
                    if ("SEMAINE".equals(periode)) return !o.getDateOp().isBefore(aujourdhui.minusDays(7));
                    return o.getDateOp().getMonth() == aujourdhui.getMonth() && o.getDateOp().getYear() == aujourdhui.getYear();
                })
                .toList();

        long totalRecu = ops.stream().filter(o -> "RECU".equals(o.getSens())).mapToLong(Operation::getMontantFcfa).sum();
        long totalPaye = ops.stream().filter(o -> "PAYE".equals(o.getSens())).mapToLong(Operation::getMontantFcfa).sum();
        long resultatNet = totalRecu - totalPaye;

        // Calcul des alertes budget (80% Orange, 100% Rouge)
        List<Map<String, Object>> alertes = new ArrayList<>();
        for (Budget b : budgetRepo.findByUtilisateurId(u.getId())) {
            long depenseCat = ops.stream()
                    .filter(o -> "PAYE".equals(o.getSens()) && b.getCategorie().equalsIgnoreCase(o.getCategorie()))
                    .mapToLong(Operation::getMontantFcfa).sum();
            int pct = (int) ((depenseCat * 100) / b.getPlafondFcfa());
            if (pct >= 80) {
                String niveau = pct >= 100 ? "ROUGE" : "ORANGE";
                String msg = pct >= 100
                        ? "ATTENTION : budget " + b.getCategorie() + " dépassé (" + pct + " %)"
                        : "Attention : plus de 80 % dépensé sur " + b.getCategorie() + " (" + pct + " %)";
                alertes.add(Map.of("categorie", b.getCategorie(), "depense", depenseCat,
                        "plafond", b.getPlafondFcfa(), "pourcentage", pct, "niveau", niveau, "message", msg));
            }
        }

        return Map.of(
                "periode", periode,
                "fuseauHoraire", "GMT (Ouagadougou)",
                "totalRecu", totalRecu,
                "totalPaye", totalPaye,
                "resultatNetTresorerie", resultatNet,
                "mentionLegale", "Différence entre ce qui a été encaissé et payé. Ce n'est pas un bénéfice comptable certifié.",
                "alertesBudget", alertes
        );
    }
}
