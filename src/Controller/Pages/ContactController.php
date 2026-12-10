<?php

namespace App\Controller\Pages;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

class ContactController extends AbstractController
{
    #[Route('/contact', name: 'app_contact', methods: ['GET', 'POST'])]
    public function index(
        Request $request,
        MailerInterface $mailer
    ): Response {

        // Affichage du formulaire
        if ($request->isMethod('GET')) {
            return $this->render('Pages/contact/index.html.twig');
        }

        // Récupération des données
        $data = $request->request->all();

        $name = trim($data['name'] ?? '');
        $email = trim($data['email'] ?? '');
        $subject = trim($data['subject'] ?? '');
        $message = trim($data['message'] ?? '');
        $honeypot = trim($data['website'] ?? '');

        // Protection anti-robot
        if ($honeypot !== '') {
            return $this->redirectToRoute('app_contact');
        }

        // Vérification CSRF
        if (!$this->isCsrfTokenValid(
            'contact_form',
            $data['_token'] ?? ''
        )) {
            $this->addFlash('error', 'Le formulaire a expiré. Veuillez réessayer.');
            return $this->redirectToRoute('app_contact');
        }

        // Validation des champs
        if (
            $name === '' ||
            $email === '' ||
            $subject === '' ||
            $message === '' ||
            mb_strlen($name) > 100 ||
            mb_strlen($email) > 180 ||
            mb_strlen($subject) > 150 ||
            mb_strlen($message) > 5000 ||
            !filter_var($email, FILTER_VALIDATE_EMAIL)
        ) {
            $this->addFlash('error', 'Veuillez vérifier les informations saisies.');
            return $this->redirectToRoute('app_contact');
        }

        // Adresse d'expédition configurée dans l'environnement
        $sender = $_ENV['MAILER_FROM'] ?? $_SERVER['MAILER_FROM'] ?? getenv('MAILER_FROM');

        if (!$sender || !filter_var($sender, FILTER_VALIDATE_EMAIL)) {
            throw new \RuntimeException('La variable MAILER_FROM doit être configurée.');
        }

        // Création de l'e-mail
        $emailToSend = (new Email())
            ->from($sender)
            ->to('jeanfrancois.ferraille@gmail.com')
            ->replyTo($email)
            ->subject('Formulaire de contact : ' . $subject)
            ->text(
                "Nouveau message depuis le site.\n\n" .
                "Nom : $name\n" .
                "E-mail : $email\n" .
                "Sujet : $subject\n\n" .
                "Message :\n$message"
            );

        // Envoi
        $mailer->send($emailToSend);

        $this->addFlash('success', 'Votre message a bien été envoyé.');

        return $this->redirectToRoute('app_contact');
    }
}
