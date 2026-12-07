<?php

namespace App\Controller\Pages;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

final class ContactController extends AbstractController
{
    #[Route('/contact', name: 'app_contact', methods: ['GET', 'POST'])]
    public function index(
        Request $request,
        MailerInterface $mailer
    ): Response {

        // Valeurs initiales du formulaire
        $formData = [
            'name' => '',
            'email' => '',
            'subject' => '',
            'message' => '',
        ];

        if ($request->isMethod('POST')) {

            // Récupération des données envoyées
            $data = $request->request->all();

            // Vérification que les champs reçus sont bien des chaînes
            foreach (array_keys($formData) as $field) {
                $formData[$field] = is_string($data[$field] ?? null)
                    ? trim($data[$field])
                    : '';
            }

            $name = $formData['name'];
            $email = $formData['email'];
            $subject = $formData['subject'];
            $message = $formData['message'];

            // Vérification du jeton CSRF
            if (!$this->isCsrfTokenValid(
                'contact_form',
                $data['_token'] ?? ''
            )) {
                throw $this->createAccessDeniedException(
                    'Jeton de sécurité invalide.'
                );
            }

            // Protection anti-robot : le champ doit rester vide
            if (!empty($data['website'])) {
                // On ne révèle pas au robot que sa soumission a été détectée
                return $this->redirectToRoute('app_contact');
            }

            // Validation des données
            $isValid =
                $name !== '' &&
                $subject !== '' &&
                $message !== '' &&
                filter_var($email, FILTER_VALIDATE_EMAIL) !== false &&
                strlen($name) <= 100 &&
                strlen($email) <= 254 &&
                strlen($subject) <= 150 &&
                strlen($message) <= 5000 &&
                !preg_match('/[\r\n]/', $subject);

            if (!$isValid) {

                $this->addFlash(
                    'error',
                    'Veuillez vérifier les informations saisies.'
                );

            } else {

                try {
                    $mail = (new Email())
                        ->from('contact@ton-domaine.fr')
                        ->to('ton-adresse@email.com')
                        ->replyTo($email)
                        ->subject($subject)
                        ->text(
                            "Nom : " . $name . "\n" .
                            "Email : " . $email . "\n\n" .
                            "Message :\n" . $message
                        );

                    $mailer->send($mail);

                    $this->addFlash(
                        'success',
                        'Votre message a bien été envoyé !'
                    );

                    return $this->redirectToRoute('app_contact');

                } catch (TransportExceptionInterface $exception) {

                    // Les détails techniques restent côté serveur
                    $this->addFlash(
                        'error',
                        'Une erreur est survenue lors de l’envoi. Veuillez réessayer.'
                    );
                }
            }
        }

        return $this->render('Pages/contact.html.twig', [
            'formData' => $formData,
        ]);
    }
}
