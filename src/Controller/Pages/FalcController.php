<?php

namespace App\Controller\Pages;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class FalcController extends AbstractController
{
    #[Route('/falc', name: 'app_falc')]
    public function index(): Response
    {
      return $this->render('Pages/falc2/index.html.twig');
    }
}
