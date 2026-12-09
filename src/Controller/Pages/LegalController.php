
<?php

namespace App\Controller\Pages;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class LegalController extends AbstractController
{
    #[Route('/mentions-legales', name: 'app_mentions_legales')]
    public function mentionsLegales(): Response
    {
        return $this->render('Pages/legal/mentions.html.twig');
    }

    #[Route('/politique-confidentialite', name: 'app_confidentialite')]
    public function confidentialite(): Response
    {
        return $this->render('Pages/legal/confidentialite.html.twig');
    }
}
